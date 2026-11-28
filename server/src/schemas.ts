import { z } from "zod";

// Accepts only real calendar dates (rejects 2026-13-45 and 2026-02-31).
const isRealDate = (value: string) => {
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
};

export const transactionInput = z.object({
  source: z.enum(["bank", "ledger"]),
  reference: z.string().min(1),
  amount: z.number().positive(), // in rupees, e.g. 1250.5
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD")
    .refine(isRealDate, "date must be a real calendar date"),
  description: z.string().default(""),
});

export const bulkInput = z.object({
  transactions: z.array(transactionInput).min(1).max(1000),
});

export type TransactionInput = z.infer<typeof transactionInput>;
