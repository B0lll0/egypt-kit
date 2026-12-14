import { describe, expect, it } from 'vitest';
import {
  hasArabic,
  isArabicOnly,
  normalizeArabic,
  stripTashkeel,
  stripTatweel,
  toArabicDigits,
  toWesternDigits,
} from '../src/arabic.js';

describe('arabic', () => {
  it('converts between Western and Arabic-Indic / Persian digits', () => {
    expect(toArabicDigits('2026-01-15')).toBe('٢٠٢٦-٠١-١٥');
    expect(toArabicDigits(12345)).toBe('١٢٣٤٥');
    expect(toWesternDigits('٢٠٢٦-۰۱-١٥')).toBe('2026-01-15');
  });

  it('strips tashkeel and tatweel cleanly', () => {
    expect(stripTashkeel('مَرْحَباً بِكُمْ فِي مِصْرَ')).toBe('مرحبا بكم في مصر');
    expect(stripTatweel('القاهــــرة')).toBe('القاهرة');
  });

  it('normalizes Arabic text for search with configurable options', () => {
    expect(normalizeArabic('  أَحْمَدُ  إِبْرَاهِيمَ  مُصْطَفَى  القَاهِرَةُ  ١٢٣  ')).toBe(
      'احمد ابراهيم مصطفي القاهره 123',
    );
    expect(
      normalizeArabic('مُؤْمِن ومَائِل', {
        hamza: true,
      }),
    ).toBe('مومن ومايل');
    expect(
      normalizeArabic('القاهرة', {
        taaMarbuta: false,
      }),
    ).toBe('القاهرة');
  });

  it('detects Arabic script properly', () => {
    expect(hasArabic('Hello مصر')).toBe(true);
    expect(hasArabic('Hello Egypt 123')).toBe(false);

    expect(isArabicOnly('مرحباً بكم 2026!')).toBe(true);
    expect(isArabicOnly('مرحباً بكم', { allowNumbers: false, allowPunctuation: false })).toBe(true);
    expect(isArabicOnly('مرحباً ٢٠٢٦', { allowNumbers: false })).toBe(false);
    expect(isArabicOnly('مرحباً، بكم', { allowPunctuation: false })).toBe(false);
    expect(isArabicOnly('مرحبا Hello')).toBe(false);
    expect(isArabicOnly('12345')).toBe(false);
  });
});
