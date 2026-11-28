import { NewTxn } from "./api";

// Expected header: source,reference,amount,date,description
export function parseCsv(text: string): NewTxn[] {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  if (!header.toLowerCase().startsWith("source,reference,amount,date")) {
    throw new Error("CSV header must be: source,reference,amount,date,description");
  }
  return lines
    .filter((line) => line.trim() !== "")
    .map((line, i) => {
      const [source, reference, amount, date, ...rest] = line.split(",");
      if (source !== "bank" && source !== "ledger") {
        throw new Error(`Row ${i + 2}: source must be "bank" or "ledger"`);
      }
      const value = Number(amount);
      if (!Number.isFinite(value) || value <= 0) {
        throw new Error(`Row ${i + 2}: amount must be a positive number`);
      }
      return { source, reference, amount: value, date, description: rest.join(",").trim() };
    });
}
