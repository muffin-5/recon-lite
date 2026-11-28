import { Router } from "express";
import { pool } from "../db";
import { findMatches, Txn } from "../reconcile";

export const reconcileRouter = Router();

interface Row {
  id: number;
  source: "bank" | "ledger";
  reference: string;
  amount_cents: number;
  date: string;
}

// POST /reconcile  matches all currently unmatched bank and ledger rows
reconcileRouter.post("/", async (_req, res) => {
  const { rows } = await pool.query<Row>(
    `SELECT id, source, reference, amount_cents, to_char(txn_date, 'YYYY-MM-DD') AS date
     FROM transactions WHERE matched_with IS NULL ORDER BY txn_date, id`,
  );
  const txns: Txn[] = rows.map((r) => ({
    id: r.id,
    source: r.source,
    reference: r.reference,
    amountCents: r.amount_cents,
    date: r.date,
  }));
  const bank = txns.filter((t) => t.source === "bank");
  const ledger = txns.filter((t) => t.source === "ledger");
  const matches = findMatches(bank, ledger);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const m of matches) {
      await client.query("UPDATE transactions SET matched_with = $2 WHERE id = $1", [m.bankId, m.ledgerId]);
      await client.query("UPDATE transactions SET matched_with = $2 WHERE id = $1", [m.ledgerId, m.bankId]);
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  res.json({
    newlyMatched: matches.length,
    unmatchedBank: bank.length - matches.length,
    unmatchedLedger: ledger.length - matches.length,
  });
});
