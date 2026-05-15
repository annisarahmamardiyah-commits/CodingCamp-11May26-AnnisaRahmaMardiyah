'use strict';

const { formatAmount } = require('../../js/app.js');

describe('formatAmount', () => {
  // Basic formatting
  test('formats an integer to two decimal places', () => {
    expect(formatAmount(5)).toBe('5.00');
  });

  test('formats zero to "0.00"', () => {
    expect(formatAmount(0)).toBe('0.00');
  });

  test('formats a value already at two decimal places unchanged', () => {
    expect(formatAmount(12.50)).toBe('12.50');
  });

  test('formats a value with one decimal place to two', () => {
    expect(formatAmount(3.1)).toBe('3.10');
  });

  // Rounding
  test('rounds down when third decimal is less than 5', () => {
    expect(formatAmount(1.234)).toBe('1.23');
  });

  test('rounds up (half-up) when third decimal is exactly 5', () => {
    expect(formatAmount(1.235)).toBe('1.24');
  });

  test('rounds up when third decimal is greater than 5', () => {
    expect(formatAmount(1.236)).toBe('1.24');
  });

  // No currency symbol
  test('result contains no dollar sign', () => {
    expect(formatAmount(100)).not.toContain('$');
  });

  test('result contains no euro sign', () => {
    expect(formatAmount(100)).not.toContain('€');
  });

  test('result contains no pound sign', () => {
    expect(formatAmount(100)).not.toContain('£');
  });

  // Exactly two decimal places
  test('result always has exactly two digits after the decimal point', () => {
    const result = formatAmount(42.1);
    const parts = result.split('.');
    expect(parts).toHaveLength(2);
    expect(parts[1]).toHaveLength(2);
  });

  // Large values
  test('formats the maximum allowed amount correctly', () => {
    expect(formatAmount(99999999.99)).toBe('99999999.99');
  });

  test('formats a large round number', () => {
    expect(formatAmount(1000000)).toBe('1000000.00');
  });

  // Small values
  test('formats the minimum positive amount (0.01)', () => {
    expect(formatAmount(0.01)).toBe('0.01');
  });

  test('formats 0.005 with half-up rounding to "0.01"', () => {
    expect(formatAmount(0.005)).toBe('0.01');
  });
});
