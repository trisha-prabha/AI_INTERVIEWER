// backend/routes/sessionRoutes.js
import express from "express";
import {
  createSession,
  getSessions,
  getSessionById,
  deleteSession,
  submitAnswer,
  endSession,
} from "../controllers/sessionController.js";

import { protect } from "../middleware/authMiddleware.js"; // ✅ ADD THIS

const router = express.Router();

// ✅ ALL ROUTES PROTECTED
router.post("/", protect, createSession);
router.get("/", protect, getSessions);
router.get("/:id", protect, getSessionById);
router.delete("/:id", protect, deleteSession);
router.post("/:id/submit", protect, submitAnswer);
router.post("/:id/end", protect, endSession);

export default router;
