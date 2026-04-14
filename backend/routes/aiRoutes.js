import express from "express";
import { generateAIResponse, generateQuestions } from "../controllers/aiController.js";

const router = express.Router();

// AITest uses this
router.post("/", generateAIResponse);

// Interview flow can use this
router.post("/generate-questions", generateQuestions);

// 🔥 CRITICAL FIX (THIS WAS MISSING)
export default router;
