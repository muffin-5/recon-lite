import { Router } from "express";
import { pool } from "../db";
import { bulkInput } from "../schemas";

export const transactionsRouter = Router();

interface Row {
  id: number;
  source: "bank" | "ledger";
  reference: string;
  amount_cents: number;
  date: string;
  description: string;
  matched_with: number | null;
}

const COLUMNS = `id, source, reference, amount_cents,
  to_char(txn_date, 'YYYY-MM-DD') AS date, description, matched_with`;

function toApi(row: Row) {
  return {
    id: row.id,
    source: row.source,
    reference: row.reference,
    amount: row.amount_cents / 100,
    date: row.date,
    description: row.description,
    status: row.matched_with ? "matched" : "unmatched",
    matchedWith: row.matched_with,
  };
}

// GET /transactions?source=bank&status=unmatched
transactionsRouter.get("/", async (req, res) => {
  const { source, status } = req.query;
  const where: string[] = [];
  const params: unknown[] = [];

  if (source === "bank" || source === "ledger") {
    params.push(source);
    where.push(`source = $${params.length}`);
  }
  if (status === "matched") where.push("matched_with IS NOT NULL");
  if (status === "unmatched") where.push("matched_with IS NULL");

  const sql = `SELECT ${COLUMNS} FROM transactions
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY txn_date, id`;
  const { rows } = await pool.query<Row>(sql, params);
  res.json(rows.map(toApi));
});

// POST /transactions  { transactions: [...] }
transactionsRouter.post("/", async (req, res) => {
  const parsed = bulkInput.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid payload", details: parsed.error.flatten() });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const t of parsed.data.transactions) {
      await client.query(
        `INSERT INTO transactions (source, reference, amount_cents, txn_date, description)
         VALUES ($1, $2, $3, $4, $5)`,
        [t.source, t.reference, Math.round(t.amount * 100), t.date, t.description],
      );
    }
    await client.query("COMMIT");
    res.status(201).json({ inserted: parsed.data.transactions.length });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
});

// DELETE /transactions  (clears everything, handy for demos)
transactionsRouter.delete("/", async (_req, res) => {
  await pool.query("TRUNCATE transactions RESTART IDENTITY");
  res.status(204).end();
});
