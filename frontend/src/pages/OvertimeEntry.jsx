import React, { useState, useEffect } from "react";
import "./OvertimeEntry.css";
import axiosInstance from "../utils/AxiosInstance";
import { useNavigate } from "react-router-dom";

// ─── Validation helpers (must mirror backend) ─────────────────────────────────

const todayStr = () => new Date().toISOString().split("T")[0];

const daysAgoStr = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
};

const validateForm = ({ employeeId, entryDate, hours, reason }) => {
  const errors = {};

  if (!employeeId) errors.employeeId = "Please select a worker.";
  if (!entryDate)  errors.entryDate  = "Date is required.";
  if (!hours)      errors.hours      = "Overtime hours are required.";
  if (!reason || reason.trim() === "") errors.reason = "Reason is required.";

  if (hours !== "" && (isNaN(Number(hours)) || Number(hours) < 1 || Number(hours) > 6)) {
    errors.hours = "Overtime hours must be between 1 and 6.";
  }

  if (entryDate) {
    if (entryDate > todayStr()) {
      errors.entryDate = "Date cannot be in the future.";
    } else if (entryDate < daysAgoStr(7)) {
      errors.entryDate = "Date cannot be more than 7 days in the past.";
    }
  }

  if (reason && reason.trim().length > 0 && reason.trim().length < 10) {
    errors.reason = "Reason must be at least 10 characters.";
  }

  return errors;
};

// ─── Component ────────────────────────────────────────────────────────────────

const OvertimeEntry = () => {
  const navigate = useNavigate();

  // Form state
  const [employeeId, setEmployeeId] = useState("");
  const [entryDate,  setEntryDate]  = useState("");
  const [hours,      setHours]      = useState("");
  const [reason,     setReason]     = useState("");

  // UI state
  const [fieldErrors,  setFieldErrors]  = useState({});
  const [apiError,     setApiError]     = useState("");
  const [successMsg,   setSuccessMsg]   = useState("");
  const [submitting,   setSubmitting]   = useState(false);

  // Data
  const [employees, setEmployees] = useState([]);
  const [entries,   setEntries]   = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(true);

  // ── Fetch employees for dropdown ──
  useEffect(() => {
    axiosInstance
      .get("/overtime/employees")
      .then((res) => setEmployees(res.data))
      .catch((err) => console.error("Error fetching employees:", err));
  }, []);

  // ── Fetch existing overtime entries ──
  const fetchEntries = () => {
    setLoadingEntries(true);
    axiosInstance
      .get("/overtime/entries")
      .then((res) => setEntries(res.data))
      .catch((err) => console.error("Error fetching overtime entries:", err))
      .finally(() => setLoadingEntries(false));
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  // ── Handle submit ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    setSuccessMsg("");

    // Frontend validation
    const errors = validateForm({ employeeId, entryDate, hours, reason });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await axiosInstance.post("/overtime/entry", {
        employee_id: employeeId,
        entry_date:  entryDate,
        hours:       Number(hours),
        reason:      reason.trim(),
      });

      setSuccessMsg("Overtime entry submitted successfully!");
      // Reset form
      setEmployeeId("");
      setEntryDate("");
      setHours("");
      setReason("");
      setFieldErrors({});
      fetchEntries(); // Refresh history table
    } catch (err) {
      if (err.response?.data?.errors) {
        // Structured validation errors from backend
        setApiError(err.response.data.errors.join(" "));
      } else if (err.response?.data?.message) {
        setApiError(err.response.data.message);
      } else {
        setApiError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ── Per-field validate-on-change helper ──
  const revalidate = (overrides = {}) => {
    const current = { employeeId, entryDate, hours, reason, ...overrides };
    const errors = validateForm(current);
    setFieldErrors(errors);
  };

  // ── Helpers ──
  const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : "—");

  return (
    <div className="ot-page">
      {/* ── Header ── */}
      <header className="ot-header">
        <div>
          <h1 className="ot-title">Overtime Entry</h1>
          <p className="ot-subtitle">Log overtime hours for site workers</p>
        </div>
        <button className="ot-back-btn" onClick={() => navigate("/dashboard")}>
          ← Back to Dashboard
        </button>
      </header>

      {/* ── Form Card ── */}
      <div className="ot-card">
        <h2 className="ot-card-title">New Overtime Entry</h2>

        {/* API-level errors banner */}
        {apiError && (
          <div className="ot-alert ot-alert--error" role="alert">
            <span className="ot-alert__icon">⚠</span>
            <span>{apiError}</span>
          </div>
        )}

        {/* Success banner */}
        {successMsg && (
          <div className="ot-alert ot-alert--success" role="status">
            <span className="ot-alert__icon">✔</span>
            <span>{successMsg}</span>
          </div>
        )}

        <form className="ot-form" onSubmit={handleSubmit} noValidate>
          {/* Worker */}
          <div className={`ot-field ${fieldErrors.employeeId ? "ot-field--error" : ""}`}>
            <label className="ot-label" htmlFor="ot-worker">
              Worker <span className="ot-required">*</span>
            </label>
            <select
              id="ot-worker"
              className="ot-input"
              value={employeeId}
              onChange={(e) => {
                setEmployeeId(e.target.value);
                revalidate({ employeeId: e.target.value });
              }}
            >
              <option value="">— Select a worker —</option>
              {employees.map((emp) => (
                <option key={emp.employee_id} value={emp.employee_id}>
                  {emp.first_name} {emp.last_name}
                </option>
              ))}
            </select>
            {fieldErrors.employeeId && (
              <p className="ot-error-msg">{fieldErrors.employeeId}</p>
            )}
          </div>

          {/* Date */}
          <div className={`ot-field ${fieldErrors.entryDate ? "ot-field--error" : ""}`}>
            <label className="ot-label" htmlFor="ot-date">
              Date <span className="ot-required">*</span>
            </label>
            <input
              id="ot-date"
              type="date"
              className="ot-input"
              value={entryDate}
              max={todayStr()}
              onChange={(e) => {
                setEntryDate(e.target.value);
                revalidate({ entryDate: e.target.value });
              }}
            />
            {fieldErrors.entryDate && (
              <p className="ot-error-msg">{fieldErrors.entryDate}</p>
            )}
          </div>

          {/* Overtime Hours */}
          <div className={`ot-field ${fieldErrors.hours ? "ot-field--error" : ""}`}>
            <label className="ot-label" htmlFor="ot-hours">
              Overtime Hours <span className="ot-required">*</span>
              <span className="ot-hint"> (Max 6 hours per day)</span>
            </label>
            <input
              id="ot-hours"
              type="number"
              className="ot-input"
              min="1"
              max="6"
              step="0.5"
              placeholder="e.g. 2"
              value={hours}
              onChange={(e) => {
                setHours(e.target.value);
                revalidate({ hours: e.target.value });
              }}
            />
            {fieldErrors.hours && (
              <p className="ot-error-msg">{fieldErrors.hours}</p>
            )}
          </div>

          {/* Reason */}
          <div className={`ot-field ${fieldErrors.reason ? "ot-field--error" : ""}`}>
            <label className="ot-label" htmlFor="ot-reason">
              Reason <span className="ot-required">*</span>
              <span className="ot-hint"> (Min 10 characters)</span>
            </label>
            <textarea
              id="ot-reason"
              className="ot-input ot-textarea"
              placeholder="Describe the reason for overtime..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                revalidate({ reason: e.target.value });
              }}
            />
            <div className="ot-char-count">
              {reason.trim().length} / 10 min characters
            </div>
            {fieldErrors.reason && (
              <p className="ot-error-msg">{fieldErrors.reason}</p>
            )}
          </div>

          <button
            type="submit"
            className="ot-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Submitting…" : "Submit Overtime Entry"}
          </button>
        </form>
      </div>

      {/* ── History Table ── */}
      <div className="ot-card ot-card--history">
        <h2 className="ot-card-title">Overtime History</h2>

        {loadingEntries ? (
          <p className="ot-loading">Loading entries…</p>
        ) : entries.length === 0 ? (
          <p className="ot-empty">No overtime entries found.</p>
        ) : (
          <div className="ot-table-wrapper">
            <table className="ot-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Worker</th>
                  <th>Date</th>
                  <th>Hours</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, idx) => (
                  <tr key={entry.id}>
                    <td>{idx + 1}</td>
                    <td>{entry.employee_name}</td>
                    <td>{formatDate(entry.entry_date)}</td>
                    <td>
                      <span className="ot-hours-badge">{entry.hours}h</span>
                    </td>
                    <td className="ot-reason-cell">{entry.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OvertimeEntry;
