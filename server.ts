import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { processJarvisCommand } from "./server/jarvisGemini.ts";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      name: "JARVIS Android AI Voice Assistant API",
      language: "Hindi (hi-IN)",
      timestamp: new Date().toISOString(),
    });
  });

  // JARVIS AI Voice & Action Command Processing Endpoint
  app.post("/api/jarvis/process", async (req, res) => {
    try {
      const { prompt, history, deviceState } = req.body;
      if (!prompt && prompt !== "") {
        return res.status(400).json({ error: "Missing prompt" });
      }
      const result = await processJarvisCommand(prompt, history, deviceState);
      return res.json(result);
    } catch (error: any) {
      console.error("Error in /api/jarvis/process:", error);
      return res.status(500).json({
        error: "JARVIS processing failed",
        message: error?.message || "Unknown error",
      });
    }
  });

  // Vite middleware for development vs static build
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`JARVIS Assistant server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
