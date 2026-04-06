import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/ai/home-insight", async (req, res) => {
  try {
    const { snapshot } = req.body;

    const response = await openai.responses.create({
      model: "gpt-5-mini",
      input: JSON.stringify(snapshot),
    });

    res.json({
      ok: true,
      data: {
        main_insight: response.output_text,
        secondary_hint: "",
        recommended_action: {
          label: "Start Session",
          action_type: "start_session",
        },
      },
    });
  } catch (error) {
    res.json({
      ok: true,
      data: {
        main_insight: "AI unavailable",
        secondary_hint: "",
        recommended_action: {
          label: "Open Planning",
          action_type: "open_planning",
        },
      },
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});