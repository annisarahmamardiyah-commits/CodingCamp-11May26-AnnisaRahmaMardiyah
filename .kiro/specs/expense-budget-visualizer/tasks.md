# Implementation Plan: Expense & Budget Visualizer

## Overview

Build a fully client-side single-page application using plain HTML, CSS, and Vanilla JavaScript. The implementation follows a unidirectional data flow: every state mutation persists to `localStorage` and then synchronously re-renders all three views (Transaction_List, Balance_Display, Chart). Chart.js is bundled locally. All logic lives in a single `app.js` file.

---

## Tasks

- [x] 1. Set up project structure and static assets
  - Create the directory layout: `css/`, `js/`, `lib/`, `tests/unit/`, `tests/property/`
  - Create `index.html` with the full page markup: `#item-name`, `#item-amount`, `#item-category`, `#form-error`, `#transaction-list`, `#balance-amount`, `#spending-chart`, `#chart-placeholder`
  - Add `<script>` tags referencing `lib/chart.umd.js` and `js/app.js`
  - Apply heading elements (`h1`–`h3`) for section titles and `label` elements for all form fields
  - Download or copy the Chart.js UMD build into `lib/chart.umd.js`
  - _Requirements: 6.1, 6.2, 6.3, 7.3_

- [x] 2. Implement the Storage Module
  - [x] 2.1 Implement `saveToStorage(transactions)` and `loadFromStorage()`
    - `saveToStorage`: `JSON.stringify` the array and call `localStorage.setItem('expense-budget-transactions', ...)`
    - `loadFromStorage`: `localStorage.getItem` → `JSON.parse` → return array; return `[]` on `null` or any parse error
    - Catch `QuotaExceededError` in `saveToStorage`; surface it as a thrown error so callers can display a message
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_


- [ ] 3. Implement the Validator
  - [-] 3.1 Implement `validateForm(name, amount, category)`
    - Return `{ valid: true, message: '' }` when: name is non-empty after trim (≤ 100 chars), amount is numeric and in (0, 99999999.99], category is one of `['Food', 'Transport', 'Fun']`
    - Return `{ valid: false, message: '<reason>' }` for any other input combination
    - _Requirements: 1.3, 1.5, 1.6_


- [ ] 4. Implement pure computation functions
  - [-] 4.1 Implement `computeTotal(transactions)`
    - Pure function: sum all `amount` fields; return `0` for empty array
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [-] 4.2 Implement `computeCategoryTotals(transactions)`
    - Pure function: return `{ Food: number, Transport: number, Fun: number }` where each value is the sum of amounts for that category
    - _Requirements: 4.1_

  - [-] 4.3 Implement `formatAmount(value)`
    - Format a number to exactly two decimal places using half-up rounding; return a string with no currency symbol
    - _Requirements: 3.5, 3.6, 2.2_


- [~] 5. Checkpoint — Ensure all tests pass
  - Run the test suite; confirm all unit and property tests for Storage, Validator, and computation functions pass. Ask the user if any questions arise.

- [ ] 6. Implement State Module and initialization
  - [x] 6.1 Declare module-level `transactions` array and `chartInstance` reference in `app.js`
    - Initialize `transactions = []`; initialize `chartInstance = null`
    - _Requirements: 6.1, 6.3_

  - [~] 6.2 Implement `DOMContentLoaded` initialization sequence
    - Call `loadFromStorage()` to populate `transactions`
    - Call `renderList()`, `renderBalance()`, `renderChart()` in sequence
    - _Requirements: 5.3, 5.4_

- [ ] 7. Implement the Transaction_List component
  - [~] 7.1 Implement `renderList()`
    - Clear `#transaction-list`; if `transactions` is empty, insert placeholder text (Req 2.7)
    - For each transaction, create a `<li>` with item name, formatted amount, category badge, and a delete `<button data-id="...">` 
    - _Requirements: 2.1, 2.2, 2.3, 2.5, 2.7_

  - [~] 7.2 Implement `handleDelete(id)`
    - Filter `transactions` to remove the entry with matching `id`
    - Call `saveToStorage(transactions)`, then `render()` (which calls `renderList`, `renderBalance`, `renderChart`)
    - _Requirements: 2.6, 5.2_

- [ ] 8. Implement the Balance_Display component
  - [~] 8.1 Implement `renderBalance()`
    - Call `computeTotal(transactions)`, format with `formatAmount`, write to `#balance-amount`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [ ] 9. Implement the Chart component
  - [~] 9.1 Implement `destroyChart()` and `renderChart()`
    - `destroyChart`: call `chartInstance.destroy()` if instance exists, set `chartInstance = null`
    - `renderChart`: call `computeCategoryTotals`, if all totals are zero hide `<canvas>` and show `#chart-placeholder`; otherwise show `<canvas>`, hide placeholder, call `destroyChart()`, create new `Chart` instance with pie config and `CATEGORY_COLORS`
    - Handle missing `Chart` global with a fallback message in the chart area
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [ ] 10. Implement the Input_Form component and `render()` coordinator
  - [~] 10.1 Implement `validateForm` wiring, `resetForm()`, and `handleFormSubmit(event)`
    - `handleFormSubmit`: call `event.preventDefault()`, read field values, call `validateForm`; on failure show error in `#form-error` and return; on success create a `Transaction` with `crypto.randomUUID()`, push to `transactions`, call `saveToStorage` (catch `QuotaExceededError` → show error, do not push), call `render()`, call `resetForm()`
    - `resetForm`: clear `#item-name`, `#item-amount`, reset `#item-category` to blank placeholder, clear `#form-error`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 5.1, 5.8_

  - [~] 10.2 Implement `render()` coordinator
    - Single function that calls `renderList()`, `renderBalance()`, `renderChart()` in sequence
    - _Requirements: 2.4, 4.2, 4.3, 7.2_


- [ ] 11. Implement CSS styling and responsive layout
  - [~] 11.1 Write `css/styles.css`
    - Apply minimum 8px padding/margin between adjacent UI sections
    - Set body text minimum 14px
    - Make `#transaction-list` scrollable (`overflow-y: auto` with a max-height)
    - Ensure layout is responsive at 320px viewport width with no horizontal scrollbar
    - _Requirements: 7.3, 7.4, 7.5, 2.3_

- [~] 12. Implement persistence sync property test

- [~] 13. Final checkpoint — Ensure all tests pass
  - Run the full test suite (unit + property); confirm all 14 property tests and all unit tests pass. Verify `index.html` opens in a browser without console errors. Ask the user if any questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at logical boundaries
- Property tests (Properties 1–14) validate universal correctness guarantees using fast-check with a minimum of 100 iterations each
- Unit tests validate specific examples, edge cases, and DOM-dependent behavior not suited for PBT
- The `render()` coordinator guarantees all three views update synchronously, satisfying the 100 ms constraint (Req 2.4, 4.2, 4.3, 7.2)
- Chart.js must be present as `lib/chart.umd.js`; no CDN or network requests are permitted (Req 6.5)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2.1", "3.1", "4.1", "4.2", "4.3", "6.1"] },
    { "id": 1, "tasks": ["2.2", "2.3", "2.4", "3.2", "3.3", "4.4", "4.5", "4.6", "4.7", "6.2"] },
    { "id": 2, "tasks": ["7.1", "7.2", "8.1", "9.1"] },
    { "id": 3, "tasks": ["7.3", "7.4", "7.5", "7.6", "7.7", "9.2", "9.3", "10.1", "10.2"] },
    { "id": 4, "tasks": ["10.3", "10.4", "10.5", "11.1"] },
    { "id": 5, "tasks": ["12.1"] }
  ]
}
```
