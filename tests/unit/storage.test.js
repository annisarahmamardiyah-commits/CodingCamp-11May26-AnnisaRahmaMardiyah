/**
 * Unit tests for saveToStorage() and loadFromStorage()
 * Feature: expense-budget-visualizer
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8
 */

'use strict';

// ---------------------------------------------------------------------------
// Inline the functions under test so tests run without a browser DOM.
// The same implementations live in js/app.js; keep them in sync.
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'expense-budget-transactions';

// Minimal localStorage mock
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
    _store() {
      return store;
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
// Test helpers
// ---------------------------------------------------------------------------

function makeTransaction(overrides = {}) {
  return {
    id: overrides.id ?? 'test-id-1',
    name: overrides.name ?? 'Lunch',
    amount: overrides.amount ?? 12.5,
    category: overrides.category ?? 'Food',
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  localStorageMock = makeLocalStorageMock();
});

// --- loadFromStorage ---

describe('loadFromStorage', () => {
  test('returns [] when localStorage has no entry (Req 5.4)', () => {
    expect(loadFromStorage()).toEqual([]);
  });

  test('returns [] when stored value is null (Req 5.4)', () => {
    // getItem returns null by default — already covered above, but explicit:
    localStorageMock.setItem(STORAGE_KEY, null);
    // setItem stringifies null → "null", which is valid JSON but not an array
    expect(loadFromStorage()).toEqual([]);
  });

  test('returns [] when stored value is invalid JSON (Req 5.7)', () => {
    localStorageMock.setItem(STORAGE_KEY, 'not-valid-json{{{');
    expect(loadFromStorage()).toEqual([]);
  });

  test('returns [] when stored value is a JSON object (not array) (Req 5.7)', () => {
    localStorageMock.setItem(STORAGE_KEY, JSON.stringify({ foo: 'bar' }));
    expect(loadFromStorage()).toEqual([]);
  });

  test('returns [] when stored value is a JSON number (Req 5.7)', () => {
    localStorageMock.setItem(STORAGE_KEY, '42');
    expect(loadFromStorage()).toEqual([]);
  });

  test('returns [] when stored value is empty string (Req 5.7)', () => {
    localStorageMock.setItem(STORAGE_KEY, '');
    expect(loadFromStorage()).toEqual([]);
  });

  test('returns the stored array when valid JSON array is present (Req 5.3, 5.5)', () => {
    const transactions = [makeTransaction()];
    localStorageMock.setItem(STORAGE_KEY, JSON.stringify(transactions));
    expect(loadFromStorage()).toEqual(transactions);
  });

  test('returns an empty array when stored value is an empty JSON array (Req 5.4)', () => {
    localStorageMock.setItem(STORAGE_KEY, '[]');
    expect(loadFromStorage()).toEqual([]);
  });

  test('preserves order of multiple transactions (Req 5.6)', () => {
    const transactions = [
      makeTransaction({ id: '1', name: 'A', amount: 1, category: 'Food' }),
      makeTransaction({ id: '2', name: 'B', amount: 2, category: 'Transport' }),
      makeTransaction({ id: '3', name: 'C', amount: 3, category: 'Fun' }),
    ];
    localStorageMock.setItem(STORAGE_KEY, JSON.stringify(transactions));
    const loaded = loadFromStorage();
    expect(loaded).toHaveLength(3);
    expect(loaded[0].name).toBe('A');
    expect(loaded[1].name).toBe('B');
    expect(loaded[2].name).toBe('C');
  });

  test('does not throw on any parse error (Req 5.7)', () => {
    const badValues = [
      '{bad json',
      'undefined',
      '',
      '   ',
      'null',
      'true',
      '"just a string"',
    ];
    for (const val of badValues) {
      localStorageMock.setItem(STORAGE_KEY, val);
      expect(() => loadFromStorage()).not.toThrow();
    }
  });
});

// --- saveToStorage ---

describe('saveToStorage', () => {
  test('writes JSON-serialized array to localStorage (Req 5.1, 5.5)', () => {
    const transactions = [makeTransaction()];
    saveToStorage(transactions);
    const raw = localStorageMock.getItem(STORAGE_KEY);
    expect(JSON.parse(raw)).toEqual(transactions);
  });

  test('overwrites previous value on subsequent saves (Req 5.1, 5.2)', () => {
    const first = [makeTransaction({ id: '1', name: 'First' })];
    const second = [makeTransaction({ id: '2', name: 'Second' })];
    saveToStorage(first);
    saveToStorage(second);
    const raw = localStorageMock.getItem(STORAGE_KEY);
    expect(JSON.parse(raw)).toEqual(second);
  });

  test('saves an empty array correctly (Req 5.2)', () => {
    saveToStorage([]);
    const raw = localStorageMock.getItem(STORAGE_KEY);
    expect(JSON.parse(raw)).toEqual([]);
  });

  test('round-trip: save then load returns equivalent array (Req 5.5, 5.6)', () => {
    const transactions = [
      makeTransaction({ id: '1', name: 'Coffee', amount: 3.5, category: 'Food' }),
      makeTransaction({ id: '2', name: 'Bus', amount: 1.25, category: 'Transport' }),
    ];
    saveToStorage(transactions);
    const loaded = loadFromStorage();
    expect(loaded).toEqual(transactions);
  });

  test('throws QuotaExceededError when localStorage quota is exceeded (Req 5.8)', () => {
    const quotaError = new DOMException('QuotaExceededError', 'QuotaExceededError');
    localStorageMock.setItem = () => { throw quotaError; };
    expect(() => saveToStorage([makeTransaction()])).toThrow(DOMException);
  });

  test('preserves all transaction fields through save (Req 5.5)', () => {
    const tx = { id: 'abc-123', name: 'Dinner', amount: 45.99, category: 'Food' };
    saveToStorage([tx]);
    const raw = localStorageMock.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw);
    expect(parsed[0].id).toBe(tx.id);
    expect(parsed[0].name).toBe(tx.name);
    expect(parsed[0].amount).toBe(tx.amount);
    expect(parsed[0].category).toBe(tx.category);
  });
});
