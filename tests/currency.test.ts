import { describe, expect, it } from 'vitest';
import { formatEGP, parseEGP } from '../src/currency.js';

describe('currency', () => {
  it('formats EGP in English and Arabic locales', () => {
    expect(formatEGP(1250.5)).toBe('1,250.50 EGP');
    expect(formatEGP(1250.5, { symbol: 'LE' })).toBe('1,250.50 LE');
    expect(formatEGP(1250.5, { locale: 'ar' })).toBe('١٬٢٥٠٫٥٠ ج.م');
    expect(formatEGP(1250, { locale: 'ar', decimals: 0, symbol: 'جنيه' })).toBe('١٬٢٥٠ جنيه');
    expect(formatEGP(1250, { locale: 'ar', arabicDigits: false })).toBe('1,250.00 ج.م');
    expect(formatEGP(-99.5)).toBe('-99.50 EGP');
    expect(formatEGP(500, { showSymbol: false, decimals: 0 })).toBe('500');
  });

  it('throws on non-finite numbers', () => {
    expect(() => formatEGP(Number.NaN)).toThrow(RangeError);
    expect(() => formatEGP(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });

  it('parses English and Arabic formatted EGP strings', () => {
    expect(parseEGP('1,250.50 EGP')).toBe(1250.5);
    expect(parseEGP('250 LE')).toBe(250);
    expect(parseEGP('250 L.E.')).toBe(250);
    expect(parseEGP('١٬٢٥٠٫٥٠ ج.م')).toBe(1250.5);
    expect(parseEGP('٥٠٠ جنيه')).toBe(500);
    expect(parseEGP('-42.25 EGP')).toBe(-42.25);
    expect(parseEGP('not a price')).toBeNull();
  });
});
