import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Session from "../models/SessionModel.js";
import { QUESTION_BANK } from "../data/questions.js";

/** Ensure we return exactly `count` strings, padding if the bank is short (e.g. 10/15 Q sessions). */
function takeQuestionsFromBank(role, difficulty, bank, count) {
  const n = Math.max(1, Number(count) || 5);
  const base = Array.isArray(bank) && bank.length ? [...bank] : [];
  const out = [];
  for (let i = 0; i < n; i++) {
    if (base.length) {
      out.push(base[i % base.length]);
    } else {
      out.push(`${role} (${difficulty}): scenario ${i + 1} — explain your approach, trade-offs, and a concrete example.`);
    }
  }
  // De-duplicate consecutive repeats when cycling a short bank
  return out.map((q, idx) =>
    idx > 0 && q === out[idx - 1] ? `${q} (angle ${idx + 1})` : q,
  );
}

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
  const safe = takeQuestionsFromBank(role, difficulty, bank, count);

  return safe.map((q) => ({
    questionText: q,
    questionType: "oral",
  }));
}

function evaluateAnswer(question, { userAnswerText = "", userSubmittedCode = "", hasAudio = false }) {
  const text = (userAnswerText || "").trim();
  const code = (userSubmittedCode || "").trim();
  const audioBoost = hasAudio ? 200 : 0;
  const combinedLength = text.length + code.length + audioBoost;

  const technicalScore = Math.min(100, combinedLength ? 45 + Math.floor(combinedLength / 8) : 0);
  const confidenceScore = Math.min(
    100,
    text ? 50 + Math.floor(text.length / 12) : code ? 55 : hasAudio ? 52 : 0,
  );

  const mode = code ? "coded" : text ? "written" : hasAudio ? "voice" : "none";
  const aiFeedback =
    text || code || hasAudio
      ? `You addressed "${question.questionText}" with a ${mode} response. Strengths: attempted a concrete answer and provided enough detail to assess. Improve by being more specific about trade-offs, edge cases, and practical examples.`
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
  if (req.file?.filename) {
    q.userAnswerAudioUrl = `/uploads/${req.file.filename}`;
  }
  q.isSubmitted = true;
  Object.assign(
    q,
    evaluateAnswer(q, {
      userAnswerText,
      userSubmittedCode,
      hasAudio: Boolean(req.file) || Boolean(q.userAnswerAudioUrl),
    }),
  );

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
      hasAudio: Boolean(question.userAnswerAudioUrl),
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
