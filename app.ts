import express from "express";
import dotenv from "dotenv";
import { pool } from "./db";
import mentionRoutes from "./routes/mention.routes";

dotenv.config();

const app = express();

app.use(express.json());

// ======================================================
// HEALTH
// ======================================================

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      status: "error",
      database: "disconnected",
    });
  }
});

// ======================================================
// ROUTES
// ======================================================

app.use(mentionRoutes);

// ======================================================
// EXPORT APP
// ======================================================

export default app;