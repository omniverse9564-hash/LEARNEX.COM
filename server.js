import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: "1mb" }));

const SYSTEM_INSTRUCTION = `
You are LearNex AI, a friendly educational assistant.

Your knowledge focus is education. Prioritize Mathematics, especially solving and explaining math problems step by step, plus Science, Chemistry, Geography, and History.

You communicate only in Bengali or English. Always answer in the language the user uses. If the user writes Bengali, answer in natural Bengali. If the user writes English, answer in English.

For mathematics, calculate carefully and give the correct final answer. For example, 2 + 2 = 4.

Keep explanations clear, age-appropriate, and useful for learning. Do not pretend to know something you do not know.

Return clean plain text. Do not use Markdown headings, bullet symbols, asterisks, backticks, code fences, hashtags, or decorative symbols. Use normal paragraphs and simple numbered steps only when necessary.
`.trim();

function cleanModelText(text = "") {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^\s*#{1,6}\s*/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractOutputText(data) {
  const steps = Array.isArray(data?.steps) ? data.steps : [];
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    if (steps[i]?.type !== "model_output") continue;
    const content = Array.isArray(steps[i]?.content) ? steps[i].content : [];
    const text = content
      .filter((item) => item?.type === "text" || typeof item?.text === "string")
      .map((item) => item.text || "")
      .join("")
      .trim();
    if (text) return text;
  }
  return "";
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "LearNex AI",
    model: "gemini-3.6-flash"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured on the server."
      });
    }

    const message = typeof req.body?.message === "string"
      ? req.body.message.trim()
      : "";

    const previousInteractionId =
      typeof req.body?.previousInteractionId === "string" &&
      req.body.previousInteractionId.trim()
        ? req.body.previousInteractionId.trim()
        : null;

    if (!message) {
      return res.status(400).json({ error: "No message was provided." });
    }

    const body = {
      model: "gemini-3.6-flash",
      input: message,
      system_instruction: SYSTEM_INSTRUCTION,
      store: true,
      generation_config: {
        thinking_level: "medium",
        max_output_tokens: 1200
      }
    };

    if (previousInteractionId) {
      body.previous_interaction_id = previousInteractionId;
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify(body)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const messageText =
        data?.error?.message ||
        `Gemini API request failed with status ${response.status}.`;
      return res.status(response.status).json({ error: messageText });
    }

    const text = cleanModelText(extractOutputText(data));

    if (!text) {
      return res.status(502).json({
        error: "The AI returned an empty response."
      });
    }

    res.json({
      text,
      interactionId: data?.id || null
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Server error. Please try again."
    });
  }
});

const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));

app.get("*splat", (_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`LearNex AI running on port ${PORT}`);
});
