# Design Document: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a fully client-side single-page application (SPA) built with plain HTML, CSS, and Vanilla JavaScript. It has no build step, no backend, and no runtime network requests. All state is held in memory during a session and persisted to `localStorage` as JSON between sessions.

The application presents three coordinated views that update synchronously on every state change:

1. **Input_Form** — captures a new transaction (name, amount, category).
2. **Transaction_List** — shows all recorded transactions with per-row delete controls.
3. **Balance_Display + Chart** — shows the running total and a Chart.js pie chart of spending by category.

Because the entire application is a single HTML file with one CSS file and one JS file, there is no module bundler, no transpilation, and no dependency manager. Chart.js is bundled as a local file.

---

## Architecture

### High-Level Structure

```
expense-budget-visualizer/
├── index.html          # Single entry point; all markup lives here
├── css/
│   └── styles.css      # Single stylesheet
├── js/
│   └── app.js          # Single JavaScript file; all logic lives here
└── lib/
    └── chart.umd.js    # Chart.js bundled locally (UMD build)
```

### Execution Model

The application follows a simple **unidirectional data flow**:

```
User Action
    │
    ▼
State Mutation (transactions array in memory)
    │
    ▼
Persist to localStorage
    │
    ▼
Re-render all views (Transaction_List, Balance_Display, Chart)
```

There is no virtual DOM, no reactive framework, and no event bus. Every state-mutating function calls a single `render()` coordinator that updates all three views in one synchronous pass. This guarantees the 100 ms update constraint is met for any realistic transaction count.

### Initialization Flow

```
DOMContentLoaded
    │
    ├─ loadFromStorage()   → populate transactions[]
    ├─ renderList()        → paint Transaction_List
    ├─ renderBalance()     → paint Balance_Display
    └─ renderChart()       → paint Chart (or placeholder)
```

---

## Components and Interfaces

### 1. State Module

A single module-level array holds all in-memory state:

```js
/** @type {Transaction[]} */
let transactions = [];
```

All functions that read or write state operate on this array. No global variables beyond `transactions` and the Chart.js instance reference (`chartInstance`).

### 2. Input_Form Component

**HTML elements:**
- `<input type="text" id="item-name" maxlength="100">` — item name
- `<input type="number" id="item-amount" min="0.01" max="99999999.99" step="0.01">` — amount
- `<select id="item-category">` — category dropdown (`Food`, `Transport`, `Fun`)
- `<button type="submit">Add</button>`
- `<span class="error" id="form-error">` — inline error display

**JS interface:**

```js
function handleFormSubmit(event)   // validates, creates transaction, updates state
function resetForm()               // clears all fields after successful add
function validateForm(name, amount, category) // returns { valid: bool, message: string }
```

### 3. Transaction_List Component

**HTML elements:**
- `<ul id="transaction-list">` — container
- Each entry: `<li>` with item name, formatted amount, category badge, and delete `<button>`

**JS interface:**

```js
function renderList()              // full re-render of the list from transactions[]
function handleDelete(id)          // removes transaction by id, persists, re-renders all
```

### 4. Balance_Display Component

**HTML elements:**
- `<span id="balance-amount">` — displays the formatted total

**JS interface:**

```js
function renderBalance()           // computes sum, formats to 2dp, writes to DOM
function computeTotal(transactions) // pure function: Transaction[] → number
```

### 5. Chart Component

**HTML elements:**
- `<canvas id="spending-chart">` — Chart.js render target
- `<p id="chart-placeholder">` — shown when no data exists

**JS interface:**

```js
function renderChart()             // creates or updates the Chart.js pie chart
function computeCategoryTotals(transactions) // pure: Transaction[] → CategoryTotals
function destroyChart()            // tears down chartInstance before re-creating
```

### 6. Storage Module

```js
function saveToStorage(transactions)  // JSON.stringify → localStorage.setItem
function loadFromStorage()            // localStorage.getItem → JSON.parse → Transaction[]
```

### 7. Validator

```js
function validateForm(name, amount, category)
// Returns: { valid: boolean, message: string }
// Rules:
//   - name: non-empty string after trim
//   - amount: numeric, > 0, ≤ 99,999,999.99
//   - category: one of ['Food', 'Transport', 'Fun']
```

---

## Data Models

### Transaction

```js
/**
 * @typedef {Object} Transaction
 * @property {string} id        - UUID v4 generated at creation time (crypto.randomUUID)
 * @property {string} name      - Item name, 1–100 characters
 * @property {number} amount    - Positive number, > 0, ≤ 99,999,999.99
 * @property {string} category  - One of: 'Food' | 'Transport' | 'Fun'
 */
```

### CategoryTotals

```js
/**
 * @typedef {Object} CategoryTotals
 * @property {number} Food
 * @property {number} Transport
 * @property {number} Fun
 */
```

### LocalStorage Schema

Key: `"expense-budget-transactions"`  
Value: JSON array of `Transaction` objects.

```json
[
  {
    "id": "a1b2c3d4-...",
    "name": "Lunch",
    "amount": 12.50,
    "category": "Food"
  }
]
```

### Category Color Map

Fixed at module load time; never changes at runtime:

```js
const CATEGORY_COLORS = {
  Food:      '#FF6384',
  Transport: '#36A2EB',
  Fun:       '#FFCE56'
};
```

### Chart.js Configuration Snapshot

```js
{
  type: 'pie',
  data: {
    labels: ['Food', 'Transport', 'Fun'],
    datasets: [{
      data: [totals.Food, totals.Transport, totals.Fun],
      backgroundColor: [
        CATEGORY_COLORS.Food,
        CATEGORY_COLORS.Transport,
        CATEGORY_COLORS.Fun
      ]
    }]
  },
  options: {
    responsive: true,
    plugins: {
      legend: { display: true, position: 'bottom' }
    }
  }
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid transaction submission grows the list

*For any* valid transaction (non-empty name ≤ 100 chars, amount in (0, 99999999.99], category in {Food, Transport, Fun}), submitting it via the form should result in the transaction list length increasing by exactly 1 and the new transaction being present in the list.

**Validates: Requirements 1.2**

---

### Property 2: Validator rejects all invalid inputs

*For any* combination of form inputs where at least one field is invalid (empty name, amount ≤ 0, amount > 99,999,999.99, non-numeric amount, or missing/invalid category), `validateForm` should return `{ valid: false }` with a non-empty error message, and no transaction should be added to the list.

**Validates: Requirements 1.3, 1.5, 1.6**

---

### Property 3: Form resets after successful add

*For any* valid transaction, after it is successfully submitted, all form fields (name, amount, category) should be empty or reset to their default placeholder state.

**Validates: Requirements 1.4**

---

### Property 4: Transaction list preserves insertion order

*For any* sequence of valid transactions added in a given order, the rendered Transaction_List should display them in the same order they were added (first-in, first-displayed).

**Validates: Requirements 2.1**

---

### Property 5: Transaction list renders required fields with correct formatting

*For any* transaction in the list, the rendered list item should contain the item name, the amount formatted to exactly two decimal places, and the category label.

**Validates: Requirements 2.2**

---

### Property 6: Every list item has a delete button

*For any* non-empty transaction list, every rendered list item should contain exactly one delete button.

**Validates: Requirements 2.5**

---

### Property 7: Delete removes transaction from list and storage

*For any* list of transactions and any transaction within that list, after the delete action is triggered for that transaction, it should no longer appear in the in-memory transaction array or in the JSON stored in `localStorage`.

**Validates: Requirements 2.6**

---

### Property 8: Balance equals the sum of all transaction amounts

*For any* list of transactions (including the empty list), `computeTotal` should return a value equal to the arithmetic sum of all `amount` fields, and the Balance_Display should reflect that value. This property holds after every add and delete operation.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

---

### Property 9: Balance formatted to two decimal places without currency symbol

*For any* numeric total produced by `computeTotal`, the formatted display string should contain exactly two digits after the decimal point, use half-up rounding, and contain no currency symbol characters.

**Validates: Requirements 3.5, 3.6**

---

### Property 10: Category totals correctly partition spending

*For any* list of transactions, `computeCategoryTotals` should return an object where the sum of `Food + Transport + Fun` equals `computeTotal(transactions)`, and each category value equals the sum of amounts for transactions in that category.

**Validates: Requirements 4.1**

---

### Property 11: Category color mapping is deterministic

*For any* category value (`Food`, `Transport`, `Fun`), the color returned by `CATEGORY_COLORS[category]` should always be the same value regardless of call order, other state, or number of transactions in the list.

**Validates: Requirements 4.4**

---

### Property 12: Serialization round-trip preserves all transaction fields

*For any* array of Transaction objects, serializing to JSON via `saveToStorage` and then deserializing via `loadFromStorage` should produce an array that is equivalent to the original in item name, amount, category, order, and count.

**Validates: Requirements 5.3, 5.5, 5.6**

---

### Property 13: Corrupted localStorage data initializes to empty list

*For any* string stored in `localStorage` that is not valid JSON (including malformed JSON, empty string, or non-array JSON), `loadFromStorage` should return an empty array `[]` without throwing an exception.

**Validates: Requirements 5.7**

---

### Property 14: State is persisted after every mutation

*For any* sequence of add and delete operations, after each operation completes, the JSON stored in `localStorage` should be equivalent to the current in-memory `transactions` array (same items, same order, same count).

**Validates: Requirements 5.1, 5.2**

---

## Error Handling

### Form Validation Errors

- **Missing fields**: Inline error message displayed in `#form-error` span; form submission is prevented.
- **Invalid amount** (non-numeric, ≤ 0, > 99,999,999.99): Same inline error mechanism.
- Error messages are cleared on the next successful submission or when the user begins correcting the field.

### localStorage Errors

| Scenario | Behavior |
|---|---|
| `localStorage.getItem` returns `null` | Initialize with `[]` |
| `localStorage.getItem` returns invalid JSON | Catch `JSON.parse` exception, discard data, initialize with `[]` |
| `localStorage.setItem` throws `QuotaExceededError` | Catch exception, display user-visible error message, do **not** add the transaction to the in-memory list |

### Chart Rendering

- If `transactions` is empty or all category totals are zero: hide `<canvas>`, show `#chart-placeholder` text.
- If `Chart` global is unavailable (script failed to load): show a fallback message in the chart area.
- Before every `renderChart()` call, the existing Chart.js instance is destroyed via `chartInstance.destroy()` to prevent canvas reuse errors.

### General

- All event handlers are wrapped to prevent unhandled exceptions from breaking the UI.
- No network requests are made; there are no fetch/XHR error paths.

---

## Testing Strategy

### PBT Applicability Assessment

This feature contains significant pure-function logic (validation, computation, serialization) that is well-suited for property-based testing. The `validateForm`, `computeTotal`, `computeCategoryTotals`, and `saveToStorage`/`loadFromStorage` functions are all pure or near-pure and have large input spaces where randomized testing adds real value.

UI rendering and Chart.js integration are **not** suitable for PBT and will use example-based tests instead.

### Property-Based Testing

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript, no build step required — load from local file or inline in test runner).

**Configuration**: Minimum **100 iterations** per property test.

**Tag format**: `// Feature: expense-budget-visualizer, Property N: <property_text>`

Each correctness property (1–14) maps to exactly one property-based test:

| Property | Function Under Test | Generators |
|---|---|---|
| 1 | `handleFormSubmit` / list state | `fc.record({ name: fc.string(1,100), amount: fc.float({min:0.01, max:99999999.99}), category: fc.constantFrom('Food','Transport','Fun') })` |
| 2 | `validateForm` | `fc.record` with at least one invalid field |
| 3 | `resetForm` | Same as Property 1 |
| 4 | `renderList` | `fc.array(transactionArb)` |
| 5 | `renderList` | `fc.array(transactionArb, {minLength:1})` |
| 6 | `renderList` | `fc.array(transactionArb, {minLength:1})` |
| 7 | `handleDelete` | `fc.array(transactionArb, {minLength:1})` + `fc.integer` index |
| 8 | `computeTotal` | `fc.array(transactionArb)` |
| 9 | `formatAmount` | `fc.float({min:0, max:99999999.99})` |
| 10 | `computeCategoryTotals` | `fc.array(transactionArb)` |
| 11 | `CATEGORY_COLORS` lookup | `fc.constantFrom('Food','Transport','Fun')` |
| 12 | `saveToStorage` + `loadFromStorage` | `fc.array(transactionArb)` |
| 13 | `loadFromStorage` | `fc.string()` filtered to invalid JSON |
| 14 | `saveToStorage` after mutations | `fc.array(transactionArb)` |

### Unit / Example-Based Tests

Used for scenarios not covered by PBT:

- **Form structure** (Req 1.1): DOM contains `#item-name`, `#item-amount`, `#item-category`.
- **Empty state message** (Req 2.7): After deleting all transactions, `#transaction-list` shows placeholder text.
- **Chart placeholder** (Req 4.6): When `transactions = []`, `#chart-placeholder` is visible and `<canvas>` is hidden.
- **Chart legend config** (Req 4.5): Chart config object has `plugins.legend.display = true`.
- **QuotaExceededError handling** (Req 5.8): Mock `localStorage.setItem` to throw; verify error message shown and list unchanged.
- **Synchronous update** (Req 2.4, 7.2): After add/delete, DOM reflects new state in the same call stack tick.

### Integration Tests

- Cross-browser smoke test: load `index.html` in Chrome, Firefox, Edge, Safari; verify no console errors.
- Responsive layout: viewport at 320px; verify no horizontal scrollbar.
- Performance: page load + first interaction under 2 seconds on throttled connection.

### Test File Location

```
expense-budget-visualizer/
└── tests/
    ├── unit/
    │   ├── validator.test.js
    │   ├── computeTotal.test.js
    │   ├── computeCategoryTotals.test.js
    │   ├── formatAmount.test.js
    │   └── storage.test.js
    └── property/
        └── properties.test.js   # All 14 property-based tests using fast-check
```
