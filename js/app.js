// Expense & Budget Visualizer - App Logic

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

/** @type {Transaction[]} */
let transactions = [];

/** @type {Chart|null} */
let chartInstance = null;

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'expense-budget-transactions';

const VALID_CATEGORIES = ['Food', 'Transport', 'Fun'];

const CATEGORY_COLORS = {
  Food:      '#FF6384',
  Transport: '#36A2EB',
  Fun:       '#FFCE56'
};

// ---------------------------------------------------------------------------
// Storage Module
// ---------------------------------------------------------------------------

/**
 * Persist the transactions array to localStorage as JSON.
 *
 * @param {Transaction[]} transactions
 * @throws {DOMException} Re-throws QuotaExceededError so callers can display a message.
 */
function saveToStorage(transactions) {
  // Any error (including QuotaExceededError / NS_ERROR_DOM_QUOTA_REACHED) is
  // re-thrown so callers can display an appropriate message to the user.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

/**
 * Load the transactions array from localStorage.
 * Returns [] when the key is absent or the stored value cannot be parsed.
 *
 * @returns {Transaction[]}
 */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    // Guard against non-array JSON values (e.g. a plain object or number).
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed;
  } catch (_err) {
    // Any JSON.parse error → discard corrupted data.
    return [];
  }
}

// ---------------------------------------------------------------------------
// Computation Functions
// ---------------------------------------------------------------------------

/**
 * Compute the total of all transaction amounts.
 * Pure function — does not read or write any external state.
 *
 * @param {Transaction[]} transactions
 * @returns {number} Sum of all amount fields, or 0 for an empty array.
 */
function computeTotal(transactions) {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return 0;
  }
  return transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

// ---------------------------------------------------------------------------
// Pure Computation Functions
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} Transaction
 * @property {string} id        - UUID v4 generated at creation time
 * @property {string} name      - Item name, 1–100 characters
 * @property {number} amount    - Positive number, > 0, ≤ 99,999,999.99
 * @property {'Food'|'Transport'|'Fun'} category
 */

/**
 * @typedef {Object} CategoryTotals
 * @property {number} Food
 * @property {number} Transport
 * @property {number} Fun
 */

/**
 * Computes the total spending per category.
 *
 * Pure function: given an array of transactions, returns an object with the
 * summed amounts for each of the three categories.
 *
 * @param {Transaction[]} transactions
 * @returns {CategoryTotals}
 */
function computeCategoryTotals(transactions) {
  const totals = { Food: 0, Transport: 0, Fun: 0 };
  for (const tx of transactions) {
    if (tx.category in totals) {
      totals[tx.category] += tx.amount;
    }
  }
  return totals;
}

// ---------------------------------------------------------------------------
// Formatting Functions
// ---------------------------------------------------------------------------

/**
 * Format a number to exactly two decimal places using half-up rounding.
 * Returns a string with no currency symbol.
 *
 * Uses Math.round(value * 100) / 100 to apply half-up rounding before
 * calling toFixed(2) to guarantee exactly two decimal places in the output.
 *
 * @param {number} value - The numeric value to format
 * @returns {string} The formatted string, e.g. "12.50", "0.00", "99999999.99"
 */
function formatAmount(value) {
  // Multiply by 100, round (half-up for positive numbers), divide back,
  // then use toFixed(2) to ensure exactly two decimal places.
  const rounded = Math.round(value * 100) / 100;
  return rounded.toFixed(2);
}

// ---------------------------------------------------------------------------
// Placeholder: remaining implementation added in subsequent tasks
// ---------------------------------------------------------------------------

// Export for Node.js / Jest test environment
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    saveToStorage,
    loadFromStorage,
    computeTotal,
    computeCategoryTotals,
    formatAmount,
  };
}
