import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { pool } from "./db";
import { transactionsRouter } from "./routes/transactions";
import { reconcileRouter } from "./routes/reconcile";

export const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? true }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/health/db", async (_req, res) => {
  const result = await pool.query("SELECT now() AS now");
  res.json({ status: "ok", dbTime: result.rows[0].now });
});

app.use("/transactions", transactionsRouter);
app.use("/reconcile", reconcileRouter);

// Keep this last: turns thrown errors into a JSON 500.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});
