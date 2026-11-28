export interface Txn {
  id: number;
  source: "bank" | "ledger";
  reference: string;
  amountCents: number;
  date: string; // YYYY-MM-DD
}

export interface Match {
  bankId: number;
  ledgerId: number;
}

const DAY_MS = 86_400_000;

function daysBetween(a: string, b: string): number {
  return Math.abs(Date.parse(a) - Date.parse(b)) / DAY_MS;
}

/**
 * Greedy matching: each bank transaction takes the best unused ledger
 * transaction with the same amount within `maxDays`. Same reference wins
 * first, then the closest date.
 */
export function findMatches(bank: Txn[], ledger: Txn[], maxDays = 3): Match[] {
  const used = new Set<number>();
  const matches: Match[] = [];

  for (const b of bank) {
    const candidates = ledger.filter(
      (l) =>
        !used.has(l.id) &&
        l.amountCents === b.amountCents &&
        daysBetween(b.date, l.date) <= maxDays,
    );
    if (candidates.length === 0) continue;

    candidates.sort((x, y) => {
      const refX = x.reference === b.reference ? 0 : 1;
      const refY = y.reference === b.reference ? 0 : 1;
      return refX - refY || daysBetween(b.date, x.date) - daysBetween(b.date, y.date);
    });

    used.add(candidates[0].id);
    matches.push({ bankId: b.id, ledgerId: candidates[0].id });
  }
  return matches;
}
