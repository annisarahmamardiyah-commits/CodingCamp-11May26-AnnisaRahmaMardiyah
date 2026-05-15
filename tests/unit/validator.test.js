'use strict';

const { validateForm } = require('../../js/app.js');

// ---------------------------------------------------------------------------
// validateForm — unit / example-based tests
// ---------------------------------------------------------------------------

describe('validateForm — valid inputs', () => {
  test('returns valid for a typical valid input', () => {
    const result = validateForm('Lunch', 12.5, 'Food');
    expect(result).toEqual({ valid: true, message: '' });
  });

  test('accepts amount equal to the upper bound (99999999.99)', () => {
    const result = validateForm('Max spend', 99999999.99, 'Transport');
    expect(result).toEqual({ valid: true, message: '' });
  });

  test('accepts amount just above zero (0.01)', () => {
    const result = validateForm('Coffee', 0.01, 'Fun');
    expect(result).toEqual({ valid: true, message: '' });
  });

  test('accepts name with exactly 100 characters', () => {
    const name = 'a'.repeat(100);
    const result = validateForm(name, 5, 'Food');
    expect(result).toEqual({ valid: true, message: '' });
  });

  test('trims leading/trailing whitespace from name before checking', () => {
    const result = validateForm('  Taxi  ', 20, 'Transport');
    expect(result).toEqual({ valid: true, message: '' });
  });

  test('accepts all three valid categories', () => {
    expect(validateForm('a', 1, 'Food').valid).toBe(true);
    expect(validateForm('a', 1, 'Transport').valid).toBe(true);
    expect(validateForm('a', 1, 'Fun').valid).toBe(true);
  });
});

describe('validateForm — invalid name', () => {
  test('rejects empty string name', () => {
    const result = validateForm('', 10, 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects whitespace-only name', () => {
    const result = validateForm('   ', 10, 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects name longer than 100 characters', () => {
    const name = 'a'.repeat(101);
    const result = validateForm(name, 10, 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });
});

describe('validateForm — invalid amount', () => {
  test('rejects zero amount', () => {
    const result = validateForm('Item', 0, 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects negative amount', () => {
    const result = validateForm('Item', -5, 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects amount exceeding 99999999.99', () => {
    const result = validateForm('Item', 100000000, 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects non-numeric string amount', () => {
    const result = validateForm('Item', 'abc', 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects empty string amount', () => {
    const result = validateForm('Item', '', 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects null amount', () => {
    const result = validateForm('Item', null, 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects NaN amount', () => {
    const result = validateForm('Item', NaN, 'Food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });
});

describe('validateForm — invalid category', () => {
  test('rejects empty string category', () => {
    const result = validateForm('Item', 10, '');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects unknown category', () => {
    const result = validateForm('Item', 10, 'Entertainment');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects null category', () => {
    const result = validateForm('Item', 10, null);
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });

  test('rejects category with wrong casing', () => {
    const result = validateForm('Item', 10, 'food');
    expect(result.valid).toBe(false);
    expect(result.message).not.toBe('');
  });
});

describe('validateForm — return shape', () => {
  test('always returns an object with valid (boolean) and message (string)', () => {
    const valid = validateForm('Item', 10, 'Food');
    expect(typeof valid.valid).toBe('boolean');
    expect(typeof valid.message).toBe('string');

    const invalid = validateForm('', -1, 'bad');
    expect(typeof invalid.valid).toBe('boolean');
    expect(typeof invalid.message).toBe('string');
  });

  test('message is empty string when valid is true', () => {
    const result = validateForm('Item', 10, 'Food');
    expect(result.valid).toBe(true);
    expect(result.message).toBe('');
  });

  test('message is non-empty when valid is false', () => {
    const result = validateForm('', 10, 'Food');
    expect(result.valid).toBe(false);
    expect(result.message.length).toBeGreaterThan(0);
  });
});
