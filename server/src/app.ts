import express from "express";
import { pool } from "./db";

export const app = express();

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/health/db", async (_req, res) => {
  const result = await pool.query("SELECT now() AS now");
  res.json({ status: "ok", dbTime: result.rows[0].now });
});
