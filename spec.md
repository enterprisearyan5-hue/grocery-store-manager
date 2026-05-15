# Grocery Store Manager

## Current State
- CreateBill page: lets user select customer, add items (product + quantity), apply tax, save bill. No date picker — bills always use the current timestamp from the backend.
- MonthlyBilling page: shows bills grouped by customer with month/year/day/customer filters. Bills row shows bill number, date, items count, total — no item-level breakdown.
- Bills page: list of all bills, click to see full item detail for a single bill.

## Requested Changes (Diff)

### Add
- **Date picker in CreateBill**: Allow the user to select a specific date for the bill (defaulting to today). The selected date will be stored as the bill's `createdAt` timestamp in nanoseconds. Since the backend's `createBill` uses `Time.now()`, this requires either:
  - Passing the date from the frontend and overriding it in the backend (requires backend change), OR
  - More pragmatically: add a `billDate` field (Int) to `createBill` so the frontend can pass the desired date.
- **Item-wise breakdown in Monthly Billing**: Expand each bill row in the MonthlyBilling view to show individual items (product name, quantity, rate, item total) as a sub-table or expandable section, rather than just showing "N items".

### Modify
- `CreateBill.tsx`: Add a date input (defaulting to today's date). Pass the chosen date as a timestamp to the backend `createBill` call.
- `MonthlyBilling.tsx`: Change bill rows from a summary row ("N items") to an expandable view or inline item detail table showing every item in the bill.
- Backend `createBill`: Accept an optional or required `billDate : Int` parameter so the frontend can pass the chosen date instead of always using `Time.now()`.
- Backend `BillItem` type: keep as-is.
- `Bills.tsx`: update the item detail view to show quantity correctly for piece/packet/liquid units using `fmtQty` helper (minor improvement while we're touching related code).

### Remove
- Nothing removed.

## Implementation Plan
1. Update Motoko backend: add `billDate : Int` parameter to `createBill` function, use it instead of `Time.now()`.
2. Regenerate backend bindings (backend.d.ts) to reflect the new parameter.
3. Update `CreateBill.tsx`:
   - Add a date input field (HTML date input) defaulting to today.
   - Convert the selected date string to nanosecond timestamp and pass as `billDate` to `createBill`.
4. Update `MonthlyBilling.tsx`:
   - For each bill row in the customer groups table, expand to show a nested item table with columns: Product, Qty, Rate, Amount.
   - Remove the "N items" summary cell; replace with full item list inline.
5. Update `useQueries.ts` `useCreateBill` mutation to include `billDate: bigint` in the params passed to `actor.createBill`.
