/**
 * Property-based tests for the Expense & Budget Visualizer
 * Feature: expense-budget-visualizer
 * Library: fast-check (minimum 100 iterations per property)
 *
 * This file covers:
 *   Property 12: Serialization round-trip preserves all transaction fields
 *   Property 13: Corrupted localStorage data initializes to empty list
 *
 * Validates: Requirements 5.3, 5.5, 5.6, 5.7
 */

'use strict';

const fc = require('fast-check');

// ---------------------------------------------------------------------------
// Inline the functions under test (mirrors js/app.js; keep in sync)
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'expense-budget-transactions';

function makeLocalStorageMock() {
  let store = {};
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key, value) {
      store[key] = String(value);
    },
    removeItem(key) {
      delete store[key];
    },
    clear() {
      store = {};
    },
  };
}

let localStorageMock;

function saveToStorage(transactions) {
  localStorageMock.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadFromStorage() {
  try {
    const raw = localStorageMock.getItem(STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed;
  } catch (_err) {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

/** Generates a valid transaction name: 1–100 non-empty characters */
const nameArb = fc.string({ minLength: 1, maxLength: 100 });

/** Generates a valid amount: positive float in (0, 99999999.99] */
const amountArb = fc.float({ min: 0.01, max: 99999999.99, noNaN: true });

/** Generates a valid category */
const categoryArb = fc.constantFrom('Food', 'Transport', 'Fun');

/** Generates a valid UUID-like id */
const idArb = fc.uuid();

/** Generates a complete valid Transaction object */
const transactionArb = fc.record({
  id: idArb,
  name: nameArb,
  amount: amountArb,
  category: categoryArb,
});

/** Generates an array of valid transactions (0–20 items) */
const transactionArrayArb = fc.array(transactionArb, { minLength: 0, maxLength: 20 });

// ---------------------------------------------------------------------------
// Property 12: Serialization round-trip preserves all transaction fields
// ---------------------------------------------------------------------------

// Feature: expense-budget-visualizer, Property 12: Serialization round-trip preserves all transaction fields
describe('Property 12: Serialization round-trip preserves all transaction fields', () => {
  /**
   * Validates: Requirements 5.3, 5.5, 5.6
   *
   * For any array of Transaction objects, serializing via saveToStorage and
   * then deserializing via loadFromStorage should produce an array that is
   * equivalent to the original in item name, amount, category, order, and count.
   */
  test('save then load returns equivalent array (count, order, and all fields)', () => {
    fc.assert(
      fc.property(transactionArrayArb, (transactions) => {
        localStorageMock = makeLocalStorageMock();

        saveToStorage(transactions);
        const loaded = loadFromStorage();

        // Same count
        if (loaded.length !== transactions.length) return false;

        // Same order and same field values
        for (let i = 0; i < transactions.length; i++) {
          const orig = transactions[i];
          const back = loaded[i];
          if (back.id !== orig.id) return false;
          if (back.name !== orig.name) return false;
          if (back.amount !== orig.amount) return false;
          if (back.category !== orig.category) return false;
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 13: Corrupted localStorage data initializes to empty list
// ---------------------------------------------------------------------------

// Feature: expense-budget-visualizer, Property 13: Corrupted localStorage data initializes to empty list
describe('Property 13: Corrupted localStorage data initializes to empty list', () => {
  /**
   * Validates: Requirements 5.7
   *
   * For any string stored in localStorage that is not valid JSON (including
   * malformed JSON, empty string, or non-array JSON), loadFromStorage should
   * return an empty array [] without throwing an exception.
   */
  test('invalid JSON strings always return [] without throwing', () => {
    // Arbitrary that generates strings which are NOT valid JSON arrays.
    // We use fc.string() and filter out strings that happen to be valid JSON arrays.
    const invalidJsonArb = fc.oneof(
      // Strings that are definitely not valid JSON
      fc.string({ minLength: 1, maxLength: 200 }).filter((s) => {
        try {
          const v = JSON.parse(s);
          // Exclude valid JSON arrays — those are NOT corrupted data
          return !Array.isArray(v);
        } catch {
          return true; // parse error → definitely invalid JSON
        }
      }),
      // Explicitly include common edge cases
      fc.constantFrom(
        '',
        '   ',
        '{',
        '}',
        '[',
        ']invalid',
        'undefined',
        'NaN',
        'null',       // valid JSON but not an array
        'true',       // valid JSON but not an array
        'false',      // valid JSON but not an array
        '42',         // valid JSON but not an array
        '"a string"', // valid JSON but not an array
        '{"key":"value"}' // valid JSON object but not an array
      )
    );

    fc.assert(
      fc.property(invalidJsonArb, (corruptedValue) => {
        localStorageMock = makeLocalStorageMock();
        localStorageMock.setItem(STORAGE_KEY, corruptedValue);

        let result;
        let threw = false;
        try {
          result = loadFromStorage();
        } catch (_err) {
          threw = true;
        }

        // Must not throw
        if (threw) return false;
        // Must return an empty array
        if (!Array.isArray(result)) return false;
        if (result.length !== 0) return false;

        return true;
      }),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 8: Balance equals the sum of all transaction amounts
// ---------------------------------------------------------------------------

// Feature: expense-budget-visualizer, Property 8: Balance equals the sum of all transaction amounts
describe('Property 8: Balance equals the sum of all transaction amounts', () => {
  /**
   * Validates: Requirements 3.1, 3.2, 3.3, 3.4
   *
   * For any list of transactions (including the empty list), computeTotal
   * should return a value equal to the arithmetic sum of all `amount` fields.
   * Returns 0 for an empty array.
   */

  function computeTotal(transactions) {
    if (!Array.isArray(transactions) || transactions.length === 0) {
      return 0;
    }
    return transactions.reduce((sum, tx) => sum + tx.amount, 0);
  }

  test('computeTotal returns the arithmetic sum of all amount fields', () => {
    fc.assert(
      fc.property(transactionArrayArb, (transactions) => {
        const result = computeTotal(transactions);

        // For empty array, must return exactly 0
        if (transactions.length === 0) {
          return result === 0;
        }

        // For non-empty array, result must equal the arithmetic sum
        const expected = transactions.reduce((sum, tx) => sum + tx.amount, 0);
        return result === expected;
      }),
      { numRuns: 100 }
    );
  });

  test('computeTotal returns 0 for an empty array', () => {
    fc.assert(
      fc.property(fc.constant([]), (emptyArray) => {
        return computeTotal(emptyArray) === 0;
      }),
      { numRuns: 100 }
    );
  });

  test('computeTotal result increases when a transaction is added', () => {
    fc.assert(
      fc.property(
        transactionArrayArb,
        fc.record({
          id: idArb,
          name: nameArb,
          amount: amountArb,
          category: categoryArb,
        }),
        (transactions, newTx) => {
          const before = computeTotal(transactions);
          const after = computeTotal([...transactions, newTx]);
          // After adding a transaction with a positive amount, total must increase
          return Math.abs(after - (before + newTx.amount)) < 1e-9;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('computeTotal result decreases when a transaction is deleted', () => {
    fc.assert(
      fc.property(
        fc.array(transactionArb, { minLength: 1, maxLength: 20 }),
        fc.integer({ min: 0, max: 19 }),
        (transactions, rawIndex) => {
          const index = rawIndex % transactions.length;
          const removed = transactions[index];
          const before = computeTotal(transactions);
          const remaining = transactions.filter((_, i) => i !== index);
          const after = computeTotal(remaining);
          // After removing a transaction, total must decrease by that amount
          return Math.abs(after - (before - removed.amount)) < 1e-9;
        }
      ),
      { numRuns: 100 }
    );
  });
});
