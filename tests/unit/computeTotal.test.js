'use strict';

const { computeTotal } = require('../../js/app.js');

// ---------------------------------------------------------------------------
// Unit tests for computeTotal(transactions)
// Requirements: 3.1, 3.2, 3.3, 3.4
// ---------------------------------------------------------------------------

describe('computeTotal', () => {
  // Req 3.4 — empty list returns 0
  test('returns 0 for an empty array', () => {
    expect(computeTotal([])).toBe(0);
  });

  // Req 3.1 — sums all amounts
  test('returns the amount for a single transaction', () => {
    const txs = [{ id: '1', name: 'Lunch', amount: 12.5, category: 'Food' }];
    expect(computeTotal(txs)).toBeCloseTo(12.5, 10);
  });

  // Req 3.1 — sums multiple transactions
  test('returns the sum of multiple transactions', () => {
    const txs = [
      { id: '1', name: 'Lunch', amount: 10.0, category: 'Food' },
      { id: '2', name: 'Bus', amount: 2.5, category: 'Transport' },
      { id: '3', name: 'Movie', amount: 15.0, category: 'Fun' },
    ];
    expect(computeTotal(txs)).toBeCloseTo(27.5, 10);
  });

  // Req 3.2 — total updates after adding a transaction (simulated)
  test('reflects a new transaction when added to the array', () => {
    const txs = [{ id: '1', name: 'Coffee', amount: 3.0, category: 'Food' }];
    const before = computeTotal(txs);
    txs.push({ id: '2', name: 'Taxi', amount: 7.0, category: 'Transport' });
    const after = computeTotal(txs);
    expect(after).toBeCloseTo(before + 7.0, 10);
  });

  // Req 3.3 — total updates after deleting a transaction (simulated)
  test('reflects the revised total after a transaction is removed', () => {
    const txs = [
      { id: '1', name: 'Coffee', amount: 3.0, category: 'Food' },
      { id: '2', name: 'Taxi', amount: 7.0, category: 'Transport' },
    ];
    const before = computeTotal(txs);
    const remaining = txs.filter((tx) => tx.id !== '2');
    const after = computeTotal(remaining);
    expect(after).toBeCloseTo(before - 7.0, 10);
  });

  // Edge case — single transaction with a large valid amount
  test('handles the maximum valid amount', () => {
    const txs = [{ id: '1', name: 'Big purchase', amount: 99999999.99, category: 'Fun' }];
    expect(computeTotal(txs)).toBeCloseTo(99999999.99, 2);
  });

  // Edge case — fractional amounts
  test('sums fractional amounts correctly', () => {
    const txs = [
      { id: '1', name: 'A', amount: 0.1, category: 'Food' },
      { id: '2', name: 'B', amount: 0.2, category: 'Food' },
    ];
    expect(computeTotal(txs)).toBeCloseTo(0.3, 10);
  });
});
