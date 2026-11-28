import { Pool } from "pg";

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Hosted Postgres (Neon, Supabase) needs SSL; local Docker does not.
  ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : undefined,
});
