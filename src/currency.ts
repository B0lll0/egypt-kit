import { toArabicDigits, toWesternDigits } from './arabic.js';

export type EGPSymbol = 'EGP' | 'LE' | 'ج.م' | 'جنيه';

export interface FormatEGPOptions {
  /** Output locale style (`'en'` or `'ar'`). Default: `'en'`. */
  locale?: 'en' | 'ar';
  /** Number of decimal places (piastres). Default: `2`. */
  decimals?: number;
  /** Override currency symbol (`EGP`, `LE`, `ج.م`, `جنيه`). Defaults to `'EGP'` for `'en'` and `'ج.م'` for `'ar'`. */
  symbol?: EGPSymbol;
  /** Render digits using Arabic-Indic numerals (`٠-٩`). Defaults to `true` when `locale === 'ar'`, otherwise `false`. */
  arabicDigits?: boolean;
  /** Whether to include the currency symbol. Default: `true`. */
  showSymbol?: boolean;
}

/**
 * Formats a numeric amount in Egyptian Pounds (EGP) with consistent, locale-friendly output.
 */
export function formatEGP(
  amount: number,
  options: FormatEGPOptions = {},
): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`Expected a finite number, received: ${amount}`);
  }

  const {
    locale = 'en',
    decimals = 2,
    symbol = locale === 'ar' ? 'ج.م' : 'EGP',
    arabicDigits = locale === 'ar',
    showSymbol = true,
  } = options;

  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  const fixed = absAmount.toFixed(decimals);
  const [intPart = '0', fracPart] = fixed.split('.');

  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  let formattedNumber = fracPart !== undefined ? `${groupedInt}.${fracPart}` : groupedInt;

  if (arabicDigits) {
    formattedNumber = toArabicDigits(formattedNumber)
      .replace(/,/g, '٬')
      .replace(/\./g, '٫');
  }

  const sign = isNegative ? '-' : '';
  if (!showSymbol) {
    return `${sign}${formattedNumber}`;
  }

  return `${sign}${formattedNumber} ${symbol}`;
}

/**
 * Parses a formatted Egyptian Pound string (e.g., `"1,250.50 EGP"`, `"١٬٢٥٠٫٥٠ ج.م"`,
 * `"250 LE"`) back into a finite JavaScript `number`, or returns `null` if invalid.
 */
export function parseEGP(input: string): number | null {
  const normalized = toWesternDigits(input)
    .replace(/(?:EGP|LE|L\.E\.|ج\.م|جنيه|جنيهاً|جنيها)/gi, '')
    .replace(/[٬,_\s]/g, '')
    .replace(/٫/g, '.')
    .trim();

  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) {
    return null;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}
