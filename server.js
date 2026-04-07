import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const BASE_URL = process.env.BASE_URL || "https://hypertrack-backend.onrender.com";

app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/openapi.json", (req, res) => {
  res.json({
    openapi: "3.0.0",
    info: {
      title: "HyperTrack Backend API",
      version: "1.0.0",
      description: "Backend API for HyperTrack AI Coach"
    },
    servers: [
      {
        url: BASE_URL
      }
    ],
    paths: {
      "/health": {
        get: {
          summary: "Health check",
          responses: {
            "200": {
              description: "Backend is running",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      ok: { type: "boolean" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/ai/home-insight": {
        post: {
          summary: "Get home insight",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    snapshot: {
                      type: "object"
                    }
                  },
                  required: ["snapshot"]
                }
              }
            }
          },
          responses: {
            "200": {
              description: "Home insight response",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      ok: { type: "boolean" },
                      data: {
                        type: "object",
                        properties: {
                          main_insight: { type: "string" },
                          secondary_hint: { type: "string" },
                          recommended_action: {
                            type: "object",
                            properties: {
                              label: { type: "string" },
                              action_type: { type: "string" }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/ai/chat": {
        post: {
          summary: "Chat with HyperTrack AI Coach",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string" },
                    snapshot: { type: "object" }
                  },
                  required: ["message", "snapshot"]
                }
              }
            }
          },
          responses: {
            "200": {
              description: "Chat response",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      ok: { type: "boolean" },
                      data: {
                        type: "object",
                        properties: {
                          answer: { type: "string" },
                          follow_up_options: {
                            type: "array",
                            items: { type: "string" }
                          },
                          suggested_actions: {
                            type: "array",
                            items: { type: "object" }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  });
});

app.post("/ai/home-insight", async (req, res) => {
  try {
    const { snapshot } = req.body;

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: "You are HyperTrack AI Coach. Be concise, actionable, and useful."
            }
          ]
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: JSON.stringify(snapshot)
            }
          ]
        }
      ]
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
    console.error("HOME INSIGHT ERROR:", error);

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

app.post("/ai/chat", async (req, res) => {
  try {
    const { message, snapshot } = req.body;

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: "You are HyperTrack AI Coach. Answer briefly, clearly, and in a practical way."
            }
          ]
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `User question: ${message}\n\nUser data:\n${JSON.stringify(snapshot)}`
            }
          ]
        }
      ]
    });

    res.json({
      ok: true,
      data: {
        answer: response.output_text,
        follow_up_options: [
          "What should I train today?",
          "Review my week",
          "Improve my planning"
        ],
        suggested_actions: []
      }
    });
  } catch (error) {
    console.error("CHAT ERROR:", error);

    res.json({
      ok: true,
      data: {
        answer: "AI unavailable right now.",
        follow_up_options: [],
        suggested_actions: []
      }
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
