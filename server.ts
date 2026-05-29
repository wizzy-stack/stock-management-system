import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { connectDB } from "./backend-project/db.js";
import apiRouter from "./backend-project/routes.js";

async function startServer() {
  // Initialize Database (Connects to MongoDB if MONGODB_URI is provided, otherwise falls back gracefully)
  await connectDB();

  const app = express();
  const PORT = 3000;

  // Parse JSON and URL encoded payloads
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Mount Backend API Router
  app.use("/api", apiRouter);

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "active", time: new Date() });
  });

  // Serve static assets and Vite SPA fallbacks
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback route for production
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Stock Management full-stack server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
