import { toWesternDigits } from './arabic.js';

export interface GovernorateInfo {
  readonly code: GovernorateCode;
  readonly nameEn: string;
  readonly nameAr: string;
}

export const EGYPT_GOVERNORATES = {
  '01': { code: '01', nameEn: 'Cairo', nameAr: 'القاهرة' },
  '02': { code: '02', nameEn: 'Alexandria', nameAr: 'الإسكندرية' },
  '03': { code: '03', nameEn: 'Port Said', nameAr: 'بورسعيد' },
  '04': { code: '04', nameEn: 'Suez', nameAr: 'السويس' },
  '11': { code: '11', nameEn: 'Damietta', nameAr: 'دمياط' },
  '12': { code: '12', nameEn: 'Dakahlia', nameAr: 'الدقهلية' },
  '13': { code: '13', nameEn: 'Ash Sharqia', nameAr: 'الشرقية' },
  '14': { code: '14', nameEn: 'Qalyubia', nameAr: 'القليوبية' },
  '15': { code: '15', nameEn: 'Kafr El Sheikh', nameAr: 'كفر الشيخ' },
  '16': { code: '16', nameEn: 'Gharbia', nameAr: 'الغربية' },
  '17': { code: '17', nameEn: 'Monufia', nameAr: 'المنوفية' },
  '18': { code: '18', nameEn: 'Beheira', nameAr: 'البحيرة' },
  '19': { code: '19', nameEn: 'Ismailia', nameAr: 'الإسماعيلية' },
  '21': { code: '21', nameEn: 'Giza', nameAr: 'الجيزة' },
  '22': { code: '22', nameEn: 'Beni Suef', nameAr: 'بني سويف' },
  '23': { code: '23', nameEn: 'Faiyum', nameAr: 'الفيوم' },
  '24': { code: '24', nameEn: 'Minya', nameAr: 'المنيا' },
  '25': { code: '25', nameEn: 'Asyut', nameAr: 'أسيوط' },
  '26': { code: '26', nameEn: 'Sohag', nameAr: 'سوهاج' },
  '27': { code: '27', nameEn: 'Qena', nameAr: 'قنا' },
  '28': { code: '28', nameEn: 'Aswan', nameAr: 'أسوان' },
  '29': { code: '29', nameEn: 'Luxor', nameAr: 'الأقصر' },
  '31': { code: '31', nameEn: 'Red Sea', nameAr: 'البحر الأحمر' },
  '32': { code: '32', nameEn: 'New Valley', nameAr: 'الوادي الجديد' },
  '33': { code: '33', nameEn: 'Matrouh', nameAr: 'مطروح' },
  '34': { code: '34', nameEn: 'North Sinai', nameAr: 'شمال سيناء' },
  '35': { code: '35', nameEn: 'South Sinai', nameAr: 'جنوب سيناء' },
  '88': { code: '88', nameEn: 'Outside Egypt', nameAr: 'خارج الجمهورية' },
} as const;

export type GovernorateCode = keyof typeof EGYPT_GOVERNORATES;
export type Gender = 'male' | 'female';

export type NationalIdErrorCode =
  | 'INVALID_FORMAT'
  | 'INVALID_CENTURY'
  | 'INVALID_BIRTH_DATE'
  | 'FUTURE_BIRTH_DATE'
  | 'INVALID_GOVERNORATE';

export interface NationalIdOptions {
  /** Reference date used for age & future-date checks. Defaults to `new Date()`. */
  referenceDate?: Date;
  /** Allow birth dates in the future relative to `referenceDate`. Default: `false`. */
  allowFutureDate?: boolean;
}

export interface ParsedNationalId {
  /** Normalized 14-digit Western numeral string. */
  readonly id: string;
  /** Birth century (`1900` for digit `2`, `2000` for digit `3`). */
  readonly century: 1900 | 2000;
  /** UTC birth date (`YYYY-MM-DDT00:00:00.000Z`). */
  readonly birthDate: Date;
  /** ISO calendar date string (`YYYY-MM-DD`). */
  readonly birthDateISO: string;
  /** Birth year (e.g. `1999`). */
  readonly birthYear: number;
  /** Birth month (`1`-`12`). */
  readonly birthMonth: number;
  /** Birth day (`1`-`31`). */
  readonly birthDay: number;
  /** Full years elapsed as of `referenceDate` (0 if future date is allowed). */
  readonly age: number;
  /** `true` when `age >= 18`. */
  readonly isAdult: boolean;
  /** Governorate where the birth was registered (`88` for outside Egypt). */
  readonly governorate: GovernorateInfo;
  /** Gender inferred from the 13th digit (odd = male, even = female). */
  readonly gender: Gender;
  /** 4-digit civil registry sequence number (positions 9-12, 0-indexed). */
  readonly sequenceNumber: string;
  /** 14th digit check digit. */
  readonly checkDigit: string;
}

export type NationalIdValidationResult =
  | { readonly valid: true; readonly data: ParsedNationalId }
  | {
      readonly valid: false;
      readonly errorCode: NationalIdErrorCode;
      readonly error: string;
    };

function normalizeIdInput(input: string): string {
  return toWesternDigits(input).replace(/[\s-]+/g, '').trim();
}

function calculateAge(
  birthYear: number,
  birthMonth: number,
  birthDay: number,
  refDate: Date,
): number {
  const refYear = refDate.getUTCFullYear();
  const refMonth = refDate.getUTCMonth() + 1;
  const refDay = refDate.getUTCDate();

  let age = refYear - birthYear;
  if (refMonth < birthMonth || (refMonth === birthMonth && refDay < birthDay)) {
    age -= 1;
  }
  return Math.max(0, age);
}

/**
 * Validates and parses a 14-digit Egyptian National ID (الرقم القومي المصري).
 * Supports Western (`0-9`) and Arabic-Indic (`٠-٩`) digits, ignoring spaces and hyphens.
 */
export function parseNationalId(
  input: string,
  options: NationalIdOptions = {},
): NationalIdValidationResult {
  const { referenceDate = new Date(), allowFutureDate = false } = options;

  const normalized = normalizeIdInput(input);
  if (!/^\d{14}$/.test(normalized)) {
    return {
      valid: false,
      errorCode: 'INVALID_FORMAT',
      error: 'Egyptian National ID must contain exactly 14 digits.',
    };
  }

  const centuryDigit = normalized[0];
  let century: 1900 | 2000;
  if (centuryDigit === '2') {
    century = 1900;
  } else if (centuryDigit === '3') {
    century = 2000;
  } else {
    return {
      valid: false,
      errorCode: 'INVALID_CENTURY',
      error: 'First digit must be 2 (1900s) or 3 (2000s).',
    };
  }

  const birthYear = century + Number(normalized.slice(1, 3));
  const birthMonth = Number(normalized.slice(3, 5));
  const birthDay = Number(normalized.slice(5, 7));

  if (birthMonth < 1 || birthMonth > 12 || birthDay < 1 || birthDay > 31) {
    return {
      valid: false,
      errorCode: 'INVALID_BIRTH_DATE',
      error: 'National ID contains an invalid birth month or day.',
    };
  }

  const birthDate = new Date(Date.UTC(birthYear, birthMonth - 1, birthDay));
  if (
    birthDate.getUTCFullYear() !== birthYear ||
    birthDate.getUTCMonth() + 1 !== birthMonth ||
    birthDate.getUTCDate() !== birthDay
  ) {
    return {
      valid: false,
      errorCode: 'INVALID_BIRTH_DATE',
      error: 'National ID contains a non-existent calendar date.',
    };
  }

  const refUtcStart = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate(),
  );
  if (!allowFutureDate && birthDate.getTime() > refUtcStart) {
    return {
      valid: false,
      errorCode: 'FUTURE_BIRTH_DATE',
      error: 'Birth date in National ID cannot be in the future.',
    };
  }

  const govCode = normalized.slice(7, 9);
  if (!(govCode in EGYPT_GOVERNORATES)) {
    return {
      valid: false,
      errorCode: 'INVALID_GOVERNORATE',
      error: `Unknown Egyptian governorate code: "${govCode}".`,
    };
  }

  const governorate = EGYPT_GOVERNORATES[govCode as GovernorateCode];
  const sequenceNumber = normalized.slice(9, 13);
  const genderDigit = Number(normalized[12]);
  const gender: Gender = genderDigit % 2 === 1 ? 'male' : 'female';
  const checkDigit = normalized[13]!;

  const age = calculateAge(birthYear, birthMonth, birthDay, referenceDate);
  const birthDateISO = `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(birthDay).padStart(2, '0')}`;

  return {
    valid: true,
    data: {
      id: normalized,
      century,
      birthDate,
      birthDateISO,
      birthYear,
      birthMonth,
      birthDay,
      age,
      isAdult: age >= 18,
      governorate,
      gender,
      sequenceNumber,
      checkDigit,
    },
  };
}

/**
 * Returns `true` if the input is a valid Egyptian National ID.
 */
export function isValidNationalId(
  input: string,
  options?: NationalIdOptions,
): boolean {
  return parseNationalId(input, options).valid;
}

/**
 * Extracts the UTC birth `Date` from an Egyptian National ID, or `null` if invalid.
 */
export function extractBirthDate(
  input: string,
  options?: NationalIdOptions,
): Date | null {
  const result = parseNationalId(input, options);
  return result.valid ? result.data.birthDate : null;
}

/**
 * Extracts the governorate metadata from an Egyptian National ID, or `null` if invalid.
 */
export function extractGovernorate(
  input: string,
  options?: NationalIdOptions,
): GovernorateInfo | null {
  const result = parseNationalId(input, options);
  return result.valid ? result.data.governorate : null;
}

/**
 * Extracts gender (`'male' | 'female'`) from an Egyptian National ID, or `null` if invalid.
 */
export function extractGender(
  input: string,
  options?: NationalIdOptions,
): Gender | null {
  const result = parseNationalId(input, options);
  return result.valid ? result.data.gender : null;
}

/**
 * Masks the middle digits of a valid Egyptian National ID for safe UI or log display
 * (e.g., `2990101****123`). Returns `null` if the input is not a valid National ID.
 */
export function maskNationalId(
  input: string,
  maskChar = '*',
  options?: NationalIdOptions,
): string | null {
  const result = parseNationalId(input, options);
  if (!result.valid) {
    return null;
  }
  const ch = maskChar.length > 0 ? maskChar[0]! : '*';
  const id = result.data.id;
  return `${id.slice(0, 7)}${ch.repeat(4)}${id.slice(11)}`;
}
