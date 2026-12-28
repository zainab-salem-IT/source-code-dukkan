# Spec: Safe Discount Codes

## Goal
Make discount codes safe before the sale by preventing duplicate use per order, honoring the full last expiration day using Iraq time (Asia/Baghdad, UTC+3), and keeping order totals at or above 0 IQD.

## Context
Dukkan orders use whole IQD integers. Currently, the app allows repeating a discount code, can let totals drop below 0, and can expire codes before the end of their final valid day (Asia/Baghdad, UTC+3).

## Behaviour
- A discount code can be applied at most once per order (no duplicate stacking on the same order).
- Discount codes ignore letter case: `EID10`, `eid10` and `Eid10` are the same code.
- Final order totals floor at `0` IQD and never return a negative number.
- Expiration dates are inclusive through the end of the final day (23:59:59 Asia/Baghdad, UTC+3) and expire once the next day begins.

## Limits
- Do not add a minimum order amount or multi-code stacking rules in this task (out of scope).
- Do not edit `legacy/` or change order/DB schemas.
- Do not add retry loops or new dependencies.

## Acceptance Criteria
- Applying the same code twice on the same order only applies the discount once.
- A discount larger than the order total clamps the final total to `0` IQD (never negative).
- A code expiring on `2026-12-26` is still valid through `2026-12-26T23:59:59+03:00` (`Asia/Baghdad`) and is expired starting `2026-12-27T00:00:00+03:00`.
- `eid10` gives the same discount as `EID10`, and entering both on one order applies the discount once.

## Checks
- Add and run `vitest` tests covering all four acceptance criteria (including end-of-day vs. next-day boundary).
- Run `npm test && npx tsc --noEmit`.