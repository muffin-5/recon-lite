import { describe, expect, it } from "vitest";
import { findMatches, Txn } from "./reconcile";

const bank = (id: number, amountCents: number, date: string, reference = "R"): Txn => ({
  id, source: "bank", reference, amountCents, date,
});
const ledger = (id: number, amountCents: number, date: string, reference = "R"): Txn => ({
  id, source: "ledger", reference, amountCents, date,
});

describe("findMatches", () => {
  it("matches equal amounts on the same day", () => {
    expect(findMatches([bank(1, 5000, "2026-01-05")], [ledger(2, 5000, "2026-01-05")]))
      .toEqual([{ bankId: 1, ledgerId: 2 }]);
  });

  it("matches within the date window but not outside it", () => {
    expect(findMatches([bank(1, 5000, "2026-01-05")], [ledger(2, 5000, "2026-01-08")])).toHaveLength(1);
    expect(findMatches([bank(1, 5000, "2026-01-05")], [ledger(2, 5000, "2026-01-09")])).toHaveLength(0);
  });

  it("does not match different amounts", () => {
    expect(findMatches([bank(1, 5000, "2026-01-05")], [ledger(2, 5001, "2026-01-05")])).toHaveLength(0);
  });

  it("prefers the same reference over a closer date", () => {
    const result = findMatches(
      [bank(1, 5000, "2026-01-05", "INV-9")],
      [ledger(2, 5000, "2026-01-05", "OTHER"), ledger(3, 5000, "2026-01-07", "INV-9")],
    );
    expect(result).toEqual([{ bankId: 1, ledgerId: 3 }]);
  });

  it("uses each ledger transaction only once", () => {
    const result = findMatches(
      [bank(1, 5000, "2026-01-05"), bank(2, 5000, "2026-01-05")],
      [ledger(3, 5000, "2026-01-05")],
    );
    expect(result).toHaveLength(1);
  });
});
