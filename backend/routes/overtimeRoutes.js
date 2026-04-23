import { Router } from "express";
import { createOvertimeEntry, getOvertimeEntries, getEmployeesForDropdown } from "../controllers/overtimeController.js";
import { verifyToken } from "../middleWare/authMiddleware.js";

const router = Router();

// Employee list for the worker dropdown
router.get("/employees", verifyToken, getEmployeesForDropdown);

// Submit a new overtime entry
router.post("/entry", verifyToken, createOvertimeEntry);

// Get all overtime entries (history)
router.get("/entries", verifyToken, getOvertimeEntries);

export default router;
