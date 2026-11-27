import express from "express";

const app = express();
app.use(express.json());
app.use(express.static(".")); // отдаём index.html

const systemPrompts = {
  swift: "Ты wysora, личный ИИ-помощник. Отвечай очень коротко, в одно-два предложения.",
  nova: "Ты wysora, личный ИИ-помощник. Отвечай дружелюбно и понятно, в три-пять предложений.",
  astra: "Ты wysora, личный ИИ-помощник. Отвечай подробно, по шагам, с примерами.",
};

app.post("/api/chat", async (req, res) => {
  const { model, messages } = req.body;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5-5",
        max_tokens: 1000,
        system: systemPrompts[model] || systemPrompts.nova,
        messages,
      }),
    });
    const data = await r.json();
    res.json({ text: data.content.map((i) => i.text || "").join("\n") });
  } catch (err) {
    res.status(500).json({ error: "ошибка сервера" });
  }
});

app.listen(process.env.PORT || 3000, () => console.log("wysora запущен"));
