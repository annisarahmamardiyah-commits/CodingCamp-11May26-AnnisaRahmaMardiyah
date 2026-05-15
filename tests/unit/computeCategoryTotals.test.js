'use strict';

const { computeCategoryTotals } = require('../../js/app.js');

describe('computeCategoryTotals', () => {
  test('returns all zeros for an empty transaction list', () => {
    expect(computeCategoryTotals([])).toEqual({ Food: 0, Transport: 0, Fun: 0 });
  });

  test('sums a single Food transaction', () => {
    const txs = [{ id: '1', name: 'Lunch', amount: 12.5, category: 'Food' }];
    expect(computeCategoryTotals(txs)).toEqual({ Food: 12.5, Transport: 0, Fun: 0 });
  });

  test('sums a single Transport transaction', () => {
    const txs = [{ id: '2', name: 'Bus', amount: 3.0, category: 'Transport' }];
    expect(computeCategoryTotals(txs)).toEqual({ Food: 0, Transport: 3.0, Fun: 0 });
  });

  test('sums a single Fun transaction', () => {
    const txs = [{ id: '3', name: 'Cinema', amount: 15.0, category: 'Fun' }];
    expect(computeCategoryTotals(txs)).toEqual({ Food: 0, Transport: 0, Fun: 15.0 });
  });

  test('sums multiple transactions across all categories', () => {
    const txs = [
      { id: '1', name: 'Lunch',   amount: 10.0,  category: 'Food' },
      { id: '2', name: 'Dinner',  amount: 20.0,  category: 'Food' },
      { id: '3', name: 'Bus',     amount: 5.0,   category: 'Transport' },
      { id: '4', name: 'Train',   amount: 8.0,   category: 'Transport' },
      { id: '5', name: 'Cinema',  amount: 15.0,  category: 'Fun' },
    ];
    expect(computeCategoryTotals(txs)).toEqual({ Food: 30.0, Transport: 13.0, Fun: 15.0 });
  });

  test('handles transactions with only one category present', () => {
    const txs = [
      { id: '1', name: 'Breakfast', amount: 5.0,  category: 'Food' },
      { id: '2', name: 'Lunch',     amount: 10.0, category: 'Food' },
    ];
    const result = computeCategoryTotals(txs);
    expect(result.Food).toBeCloseTo(15.0);
    expect(result.Transport).toBe(0);
    expect(result.Fun).toBe(0);
  });

  test('does not mutate the input array', () => {
    const txs = [{ id: '1', name: 'Lunch', amount: 12.5, category: 'Food' }];
    const copy = JSON.parse(JSON.stringify(txs));
    computeCategoryTotals(txs);
    expect(txs).toEqual(copy);
  });

  test('returns a fresh object each call (pure function)', () => {
    const txs = [{ id: '1', name: 'Lunch', amount: 5.0, category: 'Food' }];
    const a = computeCategoryTotals(txs);
    const b = computeCategoryTotals(txs);
    expect(a).not.toBe(b); // different object references
    expect(a).toEqual(b);  // same values
  });

  test('result always has exactly the three category keys', () => {
    const result = computeCategoryTotals([]);
    expect(Object.keys(result).sort()).toEqual(['Food', 'Fun', 'Transport']);
  });
});
