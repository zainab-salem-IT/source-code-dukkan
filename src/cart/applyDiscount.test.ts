import { describe, it, expect } from "vitest";
import { applyDiscounts, Discount, DiscountError } from "./applyDiscount";

const catalog: Discount[] = [
  { code: "EID10", kind: "percent", value: 10, expiresAt: "2026-12-31" },
  { code: "WELCOME", kind: "fixed", value: 25000, minTotalIqd: 100000 },
];

const midDecember = new Date("2026-12-15T12:00:00Z");

describe("applyDiscounts", () => {
  it("applies a percent code", () => {
    expect(applyDiscounts(200000, ["EID10"], catalog, midDecember)).toBe(180000);
  });

  it("applies a fixed code", () => {
    expect(applyDiscounts(200000, ["WELCOME"], catalog, midDecember)).toBe(175000);
  });

  it("rejects an unknown code", () => {
    expect(() => applyDiscounts(200000, ["FREE"], catalog, midDecember)).toThrow(
      DiscountError
    );
  });

  it("rejects an expired code", () => {
    const january = new Date("2027-01-02T12:00:00Z");
    expect(() => applyDiscounts(200000, ["EID10"], catalog, january)).toThrow(
      DiscountError
    );
  });

  describe("safe discounts (specs/discounts.md)", () => {
    const saleCatalog: Discount[] = [
      { code: "LASTDAY", kind: "percent", value: 10, expiresAt: "2026-12-26" },
      { code: "BIG", kind: "fixed", value: 50000 },
      { code: "lower5", kind: "percent", value: 5 },
    ];

    it("applies a repeated code only once", () => {
      expect(
        applyDiscounts(200000, ["EID10", "EID10", "EID10"], catalog, midDecember)
      ).toBe(180000);
    });

    it("still combines different codes", () => {
      expect(
        applyDiscounts(200000, ["EID10", "WELCOME"], catalog, midDecember)
      ).toBe(155000);
    });

    it.each(["eid10", "Eid10"])("accepts %s as EID10", (code) => {
      expect(applyDiscounts(200000, [code], catalog, midDecember)).toBe(180000);
    });

    it("matches a catalog code stored in lowercase", () => {
      expect(applyDiscounts(200000, ["LOWER5"], saleCatalog, midDecember)).toBe(
        190000
      );
    });

    it("applies the same code only once when the letter case differs", () => {
      expect(
        applyDiscounts(200000, ["EID10", "eid10", "Eid10"], catalog, midDecember)
      ).toBe(180000);
    });

    it("never returns a total below 0", () => {
      expect(applyDiscounts(30000, ["BIG"], saleCatalog, midDecember)).toBe(0);
    });

    it.each(["2026-12-26T12:00:00+03:00", "2026-12-26T23:59:59+03:00"])(
      "accepts a code on its last day in Iraq (%s)",
      (now) => {
        expect(
          applyDiscounts(200000, ["LASTDAY"], saleCatalog, new Date(now))
        ).toBe(180000);
      }
    );

    it("rejects a code when the next day starts in Iraq", () => {
      const nextDay = new Date("2026-12-27T00:00:00+03:00");
      expect(() =>
        applyDiscounts(200000, ["LASTDAY"], saleCatalog, nextDay)
      ).toThrow(DiscountError);
    });
  });

  // ---------------------------------------------------------------
  // YOUR TESTS: add your three unusual inputs below.
  // Example ideas: the same code twice, two codes in a different
  // order, a small cart, or the last day of a code.
  // ---------------------------------------------------------------
  it.todo("my unusual input 1");
  it.todo("my unusual input 2");
  it.todo("my unusual input 3");
});
