CREATE TABLE IF NOT EXISTS transactions (
  id            SERIAL PRIMARY KEY,
  source        TEXT NOT NULL CHECK (source IN ('bank', 'ledger')),
  reference     TEXT NOT NULL,
  amount_cents  INTEGER NOT NULL,
  txn_date      DATE NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  matched_with  INTEGER REFERENCES transactions (id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_source ON transactions (source);
