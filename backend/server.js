import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3001;
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

const LANGUAGES = {
  hindi: "Hindi (Devanagari script)",
  japanese: "Japanese (natural Japanese using Kanji, Hiragana, and Katakana)",
  marathi: "Marathi (Devanagari script)"
};

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    hasServerKey: Boolean(process.env.OPENAI_API_KEY),
    languages: Object.keys(LANGUAGES)
  });
});

app.post("/api/translate", async (req, res) => {
  const text = req.body?.text?.trim();
  const targetLang = req.body?.targetLang || "hindi";
  const targetLabel = LANGUAGES[targetLang];
  const tone = ["natural", "formal", "casual"].includes(req.body?.tone) ? req.body.tone : "natural";
  const apiKey = req.body?.apiKey?.trim() || process.env.OPENAI_API_KEY;

  if (!text) return res.status(400).json({ error: "Please enter English text to translate." });
  if (!targetLabel) return res.status(400).json({ error: "Unsupported target language." });
  if (!apiKey) {
    return res.status(400).json({
      error: "Missing OPENAI_API_KEY. Add it to backend/.env or enter it in the app."
    });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: `You are an accurate English-to-${targetLabel} translator. Translate the user's English text into ${tone}, clear ${targetLabel}. Return only the translation with no extra commentary.`
          },
          { role: "user", content: text }
        ]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Translation request failed."
      });
    }

    const translation = data?.choices?.[0]?.message?.content?.trim();
    if (!translation) return res.status(502).json({ error: "Empty response from AI model." });

    res.json({ translation, targetLang });
  } catch (err) {
    res.status(500).json({ error: err.message || "Server error during translation." });
  }
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
