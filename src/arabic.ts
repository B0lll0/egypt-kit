const ARABIC_INDIC_ZERO = 0x0660;
const EASTERN_ARABIC_INDIC_ZERO = 0x06f0;

const ARABIC_DIACRITICS_REGEX =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;
const TATWEEL_REGEX = /\u0640/g;
const ARABIC_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

export interface NormalizeArabicOptions {
  /** Normalize Alef variants (`أ`, `إ`, `آ`, `ٱ`) to bare Alef (`ا`). Default: `true`. */
  alef?: boolean;
  /** Normalize Taa Marbuta (`ة`) to Haa (`ه`). Default: `true`. */
  taaMarbuta?: boolean;
  /** Normalize Alef Maksura (`ى`) to Yaa (`ي`). Default: `true`. */
  alefMaksura?: boolean;
  /** Normalize Waw/Yaa with Hamza (`ؤ` -> `و`, `ئ` -> `ي`). Default: `false`. */
  hamza?: boolean;
  /** Remove Arabic diacritics (tashkeel / harakat). Default: `true`. */
  tashkeel?: boolean;
  /** Remove Arabic tatweel / kashida (`ـ`). Default: `true`. */
  tatweel?: boolean;
  /** Convert Arabic-Indic / Persian digits to Western digits (`0-9`). Default: `true`. */
  digits?: boolean;
  /** Trim and collapse repeated whitespace to a single space. Default: `true`. */
  whitespace?: boolean;
}

export interface IsArabicOnlyOptions {
  /** Allow Western (`0-9`) and Arabic-Indic (`٠-٩`) digits. Default: `true`. */
  allowNumbers?: boolean;
  /** Allow common punctuation marks. Default: `true`. */
  allowPunctuation?: boolean;
}

/**
 * Converts Western ASCII digits (`0-9`) to Arabic-Indic digits (`٠-٩`).
 */
export function toArabicDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (digit) =>
    String.fromCharCode(ARABIC_INDIC_ZERO + Number(digit)),
  );
}

/**
 * Converts Arabic-Indic (`٠-٩`) and Eastern Arabic-Indic / Persian (`۰-۹`)
 * digits to Western ASCII digits (`0-9`).
 */
export function toWesternDigits(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (ch) =>
      String(ch.charCodeAt(0) - ARABIC_INDIC_ZERO),
    )
    .replace(/[\u06F0-\u06F9]/g, (ch) =>
      String(ch.charCodeAt(0) - EASTERN_ARABIC_INDIC_ZERO),
    );
}

/**
 * Removes Arabic diacritics (tashkeel / harakat, including tanween, shadda, sukun, and Quranic marks).
 */
export function stripTashkeel(text: string): string {
  return text.replace(ARABIC_DIACRITICS_REGEX, '');
}

/**
 * Removes Arabic tatweel / kashida elongation characters (`ـ`).
 */
export function stripTatweel(text: string): string {
  return text.replace(TATWEEL_REGEX, '');
}

/**
 * Normalizes Arabic text for search, indexing, and case-insensitive-like matching.
 */
export function normalizeArabic(
  text: string,
  options: NormalizeArabicOptions = {},
): string {
  const {
    alef = true,
    taaMarbuta = true,
    alefMaksura = true,
    hamza = false,
    tashkeel = true,
    tatweel = true,
    digits = true,
    whitespace = true,
  } = options;

  let result = text;

  if (tashkeel) {
    result = stripTashkeel(result);
  }
  if (tatweel) {
    result = stripTatweel(result);
  }
  if (alef) {
    result = result.replace(/[أإآٱ]/g, 'ا');
  }
  if (taaMarbuta) {
    result = result.replace(/ة/g, 'ه');
  }
  if (alefMaksura) {
    result = result.replace(/ى/g, 'ي');
  }
  if (hamza) {
    result = result.replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  }
  if (digits) {
    result = toWesternDigits(result);
  }
  if (whitespace) {
    result = result.replace(/\s+/g, ' ').trim();
  }

  return result;
}

/**
 * Returns `true` if the string contains at least one Arabic script character.
 */
export function hasArabic(text: string): boolean {
  return ARABIC_CHAR_REGEX.test(text);
}

/**
 * Returns `true` if the string contains at least one Arabic character and no
 * non-Arabic letters (optionally allowing digits, whitespace, and punctuation).
 */
export function isArabicOnly(
  text: string,
  options: IsArabicOnlyOptions = {},
): boolean {
  const { allowNumbers = true, allowPunctuation = true } = options;

  if (!hasArabic(text)) {
    return false;
  }

  if (!allowNumbers && /[0-9\u0660-\u0669\u06F0-\u06F9]/.test(text)) {
    return false;
  }

  if (!allowPunctuation && /[\u060C\u061B\u061F]/.test(text)) {
    return false;
  }

  let allowed = '\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\s';
  if (allowNumbers) {
    allowed += '0-9';
  }
  if (allowPunctuation) {
    allowed += '.,!?;:\'"()\\[\\]{}\\-_/\\\\@#$%&*+=~`^|<>«»';
  }

  const pattern = new RegExp(`^[${allowed}]+$`);
  return pattern.test(text);
}
