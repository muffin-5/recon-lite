import { NewTxn } from "./api";

export const sampleData: NewTxn[] = [
  { source: "bank", reference: "INV-1001", amount: 1250.5, date: "2026-01-05", description: "Acme Corp" },
  { source: "bank", reference: "INV-1002", amount: 8900, date: "2026-01-06", description: "Globex" },
  { source: "bank", reference: "INV-1003", amount: 450, date: "2026-01-07", description: "Initech" },
  { source: "bank", reference: "INV-1004", amount: 15000, date: "2026-01-08", description: "Umbrella" },
  { source: "bank", reference: "BANK-FEE", amount: 75, date: "2026-01-09", description: "Monthly bank fee" },
  { source: "bank", reference: "INV-1006", amount: 2300, date: "2026-01-12", description: "Hooli" },
  { source: "ledger", reference: "INV-1001", amount: 1250.5, date: "2026-01-05", description: "Acme Corp" },
  { source: "ledger", reference: "INV-1002", amount: 8900, date: "2026-01-08", description: "Globex" },
  { source: "ledger", reference: "INV-1003", amount: 450, date: "2026-01-07", description: "Initech" },
  { source: "ledger", reference: "INV-1004", amount: 15000, date: "2026-01-14", description: "Umbrella" },
  { source: "ledger", reference: "INV-1007", amount: 640, date: "2026-01-10", description: "Stark Industries" },
  { source: "ledger", reference: "INV-1006", amount: 2300, date: "2026-01-12", description: "Hooli" },
];
