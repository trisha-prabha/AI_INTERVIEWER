import asyncHandler from "express-async-handler";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { QUESTION_BANK } from "../data/questions.js";

function getGeminiModel() {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) return null;

  const genAI = new GoogleGenerativeAI(key);
  return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
}

function pickFromBank({ role, level, count }) {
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
  const n = Math.max(1, Number(count) || 5);
  const base = Array.isArray(bank) && bank.length ? [...bank] : [];
  const out = [];
  for (let i = 0; i < n; i++) {
    if (base.length) {
      out.push(base[i % base.length]);
    } else {
      out.push(
        `${role} (${difficulty}): scenario ${i + 1} — explain your approach, trade-offs, and a concrete example.`,
      );
    }
  }
  return out.map((q, idx) =>
    idx > 0 && q === out[idx - 1] ? `${q} (angle ${idx + 1})` : q,
  );
}

export const generateQuestions = asyncHandler(async (req, res) => {
  const { role = "Frontend Developer", level = "Junior", count = 5 } = req.body;

  const model = getGeminiModel();
  if (!model) {
    return res.json({ questions: pickFromBank({ role, level, count }) });
  }

  const prompt = `Generate ${count} real interview questions for:
Role: ${role}
Level: ${level}

Return ONLY a JSON array of strings. No markdown.`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return res.json({ questions: parsed });
  } catch {}

  // Gemini sometimes returns extra text; fall back safely.
  return res.json({ questions: pickFromBank({ role, level, count }) });
});

export const generateAIResponse = asyncHandler(async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    res.status(400);
    throw new Error("prompt is required");
  }

  const model = getGeminiModel();
  if (!model) {
    return res.json({
      response:
        "AI is not configured. Set GEMINI_API_KEY in backend .env to enable responses.",
    });
  }

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  res.json({ response: text });
});
