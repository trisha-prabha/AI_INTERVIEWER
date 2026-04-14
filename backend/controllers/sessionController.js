import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Session from "../models/SessionModel.js";
import { QUESTION_BANK } from "../data/questions.js";

function pickQuestions({ role, level, count }) {
  const roleBank = QUESTION_BANK?.[role];
  const normalized =
    typeof level === "string" ? level.toLowerCase() : "junior";
  const difficulty =
    normalized.includes("senior")
      ? "hard"
      : normalized.includes("mid")
        ? "medium"
        : "easy";

  const bank = roleBank?.[difficulty] || roleBank?.easy || [];
  const picked = bank.slice(0, Number(count) || 5);

  // Fallback: generic questions if role isn't in the bank
  const safe = picked.length
    ? picked
    : Array.from({ length: Number(count) || 5 }, (_, i) => `${role} question ${i + 1}`);

  return safe.map((q) => ({
    questionText: q,
    questionType: "oral",
  }));
}

function evaluateAnswer(question, { userAnswerText = "", userSubmittedCode = "" }) {
  const text = (userAnswerText || "").trim();
  const code = (userSubmittedCode || "").trim();
  const combinedLength = text.length + code.length;

  const technicalScore = Math.min(100, combinedLength ? 45 + Math.floor(combinedLength / 8) : 0);
  const confidenceScore = Math.min(100, text ? 50 + Math.floor(text.length / 12) : code ? 55 : 0);

  const aiFeedback = combinedLength
    ? `You addressed "${question.questionText}" with a ${code ? "coded" : "written"} response. Strengths: attempted a concrete answer and provided enough detail to assess. Improve by being more specific about trade-offs, edge cases, and practical examples.`
    : "No usable answer was submitted for this question.";

  const idealAnswer = `Strong answer outline for "${question.questionText}":
- Start with a concise definition or approach.
- Explain key concepts, trade-offs, and edge cases.
- Add one practical example.
- If coding is relevant, present a clean solution and discuss complexity.`;

  return {
    technicalScore,
    confidenceScore,
    aiFeedback,
    idealAnswer,
    isEvaluated: true,
  };
}

function summarizeSession(session) {
  const total = session.questions.length || 1;
  const avgTechnical = Math.round(
    session.questions.reduce((sum, q) => sum + (q.technicalScore || 0), 0) / total,
  );
  const avgConfidence = Math.round(
    session.questions.reduce((sum, q) => sum + (q.confidenceScore || 0), 0) / total,
  );

  session.metrics = {
    avgTechnical,
    avgConfidence,
  };
  session.overallScore = Math.round((avgTechnical + avgConfidence) / 2);
}

export const createSession = asyncHandler(async (req, res) => {
  console.log("🔥 Create session hit");

  if (mongoose.connection.readyState !== 1) {
    res.status(503);
    throw new Error(
      "Database not connected. Start MongoDB (or set MONGO_URI) and try again.",
    );
  }

  if (!req.user) {
    console.log("❌ USER NOT FOUND");
    res.status(401);
    throw new Error("User not authorized");
  }

  const { role, level, interviewType, count } = req.body;

  if (!role || !level || !interviewType) {
    res.status(400);
    throw new Error("role, level and interviewType are required");
  }

  const session = await Session.create({
    user: req.user._id,
    role,
    level,
    interviewType,
    status: "in-progress",
    questions: pickQuestions({ role, level, count }),
  });

  console.log("✅ Session created:", session._id);
  res.status(201).json(session);
});

export const getSessions = asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503);
    throw new Error(
      "Database not connected. Start MongoDB (or set MONGO_URI) and try again.",
    );
  }
  const sessions = await Session.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(sessions);
});

export const getSessionById = asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503);
    throw new Error(
      "Database not connected. Start MongoDB (or set MONGO_URI) and try again.",
    );
  }
  const session = await Session.findById(req.params.id);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }
  if (session.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not allowed");
  }
  res.json(session);
});

export const deleteSession = asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503);
    throw new Error(
      "Database not connected. Start MongoDB (or set MONGO_URI) and try again.",
    );
  }
  const session = await Session.findById(req.params.id);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }
  if (session.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not allowed");
  }
  await session.deleteOne();
  res.json({ message: "Session deleted" });
});

export const submitAnswer = asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503);
    throw new Error(
      "Database not connected. Start MongoDB (or set MONGO_URI) and try again.",
    );
  }
  const { questionIndex, userAnswerText, userSubmittedCode } = req.body;

  const session = await Session.findById(req.params.id);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }
  if (session.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not allowed");
  }

  const idx = Number(questionIndex);
  if (!Number.isFinite(idx) || idx < 0 || idx >= session.questions.length) {
    res.status(400);
    throw new Error("Invalid questionIndex");
  }

  const q = session.questions[idx];
  if (typeof userAnswerText === "string") q.userAnswerText = userAnswerText;
  if (typeof userSubmittedCode === "string") q.userSubmittedCode = userSubmittedCode;
  q.isSubmitted = true;
  Object.assign(q, evaluateAnswer(q, { userAnswerText, userSubmittedCode }));

  await session.save();
  res.json(session);
});

export const endSession = asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503);
    throw new Error(
      "Database not connected. Start MongoDB (or set MONGO_URI) and try again.",
    );
  }
  const session = await Session.findById(req.params.id);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }
  if (session.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not allowed");
  }

  session.questions = session.questions.map((question) => {
    if (question.isEvaluated) return question;
    const evaluated = evaluateAnswer(question, {
      userAnswerText: question.userAnswerText,
      userSubmittedCode: question.userSubmittedCode,
    });
    question.isSubmitted = Boolean(question.userAnswerText || question.userSubmittedCode);
    Object.assign(question, evaluated);
    return question;
  });

  summarizeSession(session);
  session.status = "completed";
  session.endTime = new Date();
  await session.save();
  res.json(session);
});
