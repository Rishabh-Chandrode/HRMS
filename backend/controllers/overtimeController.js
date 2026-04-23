import { db } from "../config/db.js";

// Ensure the overtime_entries table exists on first use
const ensureTableExists = () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS hrms.overtime_entries (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      employee_id   CHAR(36)     NOT NULL,
      entry_date    DATE         NOT NULL,
      hours         DECIMAL(4,1) NOT NULL,
      reason        TEXT         NOT NULL,
      created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_employee_date (employee_id, entry_date),
      CONSTRAINT fk_ot_employee FOREIGN KEY (employee_id) REFERENCES employee(employee_id)
    )
  `;
  db.query(sql, (err) => {
    if (err) console.error("Error ensuring overtime_entries table:", err);
  });
};

ensureTableExists();

// ─── Helpers ─────────────────────────────────────────────────────────────────

const todayStr = () => new Date().toISOString().split("T")[0];

/** Return YYYY-MM-DD string for `daysAgo` days before today */
const daysAgoStr = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
};

/** Promisified db.query */
const query = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.query(sql, params, (err, results) => (err ? reject(err) : resolve(results)))
  );

// ─── Validation ──────────────────────────────────────────────────────────────

const validateEntry = async (employee_id, entry_date, hours, reason) => {
  const errors = [];

  // 1. Required fields
  if (!employee_id) errors.push("Worker is required.");
  if (!entry_date)  errors.push("Date is required.");
  if (!hours && hours !== 0) errors.push("Overtime hours are required.");
  if (!reason || reason.trim() === "") errors.push("Reason is required.");

  if (errors.length > 0) return errors;

  const hoursNum = parseFloat(hours);

  // 2. Hours range 1–6
  if (isNaN(hoursNum) || hoursNum < 1 || hoursNum > 6) {
    errors.push("Overtime hours must be between 1 and 6.");
  }

  // 3. Date not in future
  if (entry_date > todayStr()) {
    errors.push("Date cannot be in the future.");
  }

  // 4. Date not more than 7 days in the past
  if (entry_date < daysAgoStr(7)) {
    errors.push("Date cannot be more than 7 days in the past.");
  }

  // 5. Reason ≥ 10 characters
  if (reason.trim().length < 10) {
    errors.push("Reason must be at least 10 characters.");
  }

  if (errors.length > 0) return errors;

  // 6. Worker must exist
  const empRows = await query(
    "SELECT employee_id FROM hrms.employee WHERE employee_id = ? LIMIT 1",
    [employee_id]
  );
  if (!empRows || empRows.length === 0) {
    errors.push("Worker not found in the system.");
    return errors;
  }

  // 7. Duplicate entry (same worker + same date)
  const dupRows = await query(
    "SELECT id FROM hrms.overtime_entries WHERE employee_id = ? AND entry_date = ? LIMIT 1",
    [employee_id, entry_date]
  );
  if (dupRows && dupRows.length > 0) {
    errors.push("An overtime entry for this worker on this date already exists.");
  }

  // 8. Monthly overtime cap of 60 hours
  const monthStart = entry_date.substring(0, 7) + "-01";
  const monthEnd = new Date(
    parseInt(entry_date.substring(0, 4)),
    parseInt(entry_date.substring(5, 7)),
    0
  )
    .toISOString()
    .split("T")[0];

  const capRows = await query(
    `SELECT COALESCE(SUM(hours), 0) AS total_hours
     FROM hrms.overtime_entries
     WHERE employee_id = ? AND entry_date BETWEEN ? AND ?`,
    [employee_id, monthStart, monthEnd]
  );
  const currentMonthTotal = parseFloat(capRows[0].total_hours) || 0;
  if (currentMonthTotal + hoursNum > 60) {
    errors.push(
      `This entry would bring the worker's monthly overtime to ${
        currentMonthTotal + hoursNum
      }h, exceeding the 60-hour cap.`
    );
  }

  return errors;
};

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * GET /api/overtime/employees
 * Lightweight list of employees for the worker dropdown.
 */
export const getEmployeesForDropdown = async (req, res) => {
  try {
    const rows = await query(
      `SELECT employee_id, first_name, last_name
       FROM hrms.employee
       ORDER BY first_name, last_name`
    );
    return res.status(200).json(rows);
  } catch (err) {
    console.error("Error fetching employees for dropdown:", err);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
};

/**
 * POST /api/overtime/entry
 * Body: { employee_id, entry_date, hours, reason }
 */
export const createOvertimeEntry = async (req, res) => {
  try {
    const { employee_id, entry_date, hours, reason } = req.body;

    const errors = await validateEntry(employee_id, entry_date, hours, reason);
    if (errors.length > 0) {
      return res.status(422).json({ message: "Validation failed.", errors });
    }

    await query(
      `INSERT INTO hrms.overtime_entries (employee_id, entry_date, hours, reason)
       VALUES (?, ?, ?, ?)`,
      [employee_id, entry_date, parseFloat(hours), reason.trim()]
    );

    return res.status(201).json({ message: "Overtime entry submitted successfully." });
  } catch (err) {
    console.error("Error creating overtime entry:", err);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
};

/**
 * GET /api/overtime/entries
 * All overtime entries with employee name, ordered by date desc.
 */
export const getOvertimeEntries = async (req, res) => {
  try {
    const rows = await query(
      `SELECT
         oe.id,
         oe.employee_id,
         CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
         oe.entry_date,
         oe.hours,
         oe.reason,
         oe.created_at
       FROM hrms.overtime_entries oe
       JOIN hrms.employee e ON e.employee_id = oe.employee_id
       ORDER BY oe.entry_date DESC, oe.created_at DESC`
    );
    return res.status(200).json(rows);
  } catch (err) {
    console.error("Error fetching overtime entries:", err);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
};
