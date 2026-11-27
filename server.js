import express from "express";

const app = express();
app.use(express.json());
app.use(express.static(".")); // отдаём index.html

// название модели можно посмотреть в AI Studio; если будет ошибка, замените на актуальное
const GEMINI_MODEL = "gemini-2.5-flash";

const systemPrompts = {
  swift: "Ты wysora, личный ИИ-помощник. Отвечай очень коротко, в одно-два предложения.",
  nova: "Ты wysora, личный ИИ-помощник. Отвечай дружелюбно и понятно, в три-пять предложений.",
  astra: "Ты wysora, личный ИИ-помощник. Отвечай подробно, по шагам, с примерами.",
};

app.post("/api/chat", async (req, res) => {
  const { model, messages } = req.body;
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompts[model] || systemPrompts.nova }] },
          contents: messages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          })),
        }),
      }
    );
    const data = await r.json();
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("\n") || "нет ответа";
    res.json({ text });
  } catch (err) {
    res.status(500).json({ error: "ошибка сервера" });
  }
});

app.listen(process.env.PORT || 3000, () => console.log("wysora запущен"));
