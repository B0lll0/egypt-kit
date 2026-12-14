import { toWesternDigits } from './arabic.js';

export type EgyptianMobileCarrier = 'Vodafone' | 'e&' | 'Orange' | 'WE';
export type EgyptianPhoneType = 'mobile' | 'landline';
export type EgyptianPhoneFormatStyle =
  | 'e164'
  | 'local'
  | 'international'
  | 'readable';

export interface LandlineAreaInfo {
  readonly code: LandlineAreaCode;
  readonly nameEn: string;
  readonly nameAr: string;
  readonly subscriberLength: 7 | 8;
}

export const EGYPT_MOBILE_PREFIXES: Readonly<Record<string, EgyptianMobileCarrier>> = {
  '010': 'Vodafone',
  '011': 'e&',
  '012': 'Orange',
  '015': 'WE',
};

export const EGYPT_LANDLINE_AREA_CODES = {
  '02': { code: '02', nameEn: 'Cairo & Giza', nameAr: 'القاهرة والجيزة', subscriberLength: 8 },
  '03': { code: '03', nameEn: 'Alexandria', nameAr: 'الإسكندرية', subscriberLength: 7 },
  '013': { code: '013', nameEn: 'Qalyubia', nameAr: 'القليوبية', subscriberLength: 7 },
  '015': { code: '015', nameEn: '10th of Ramadan', nameAr: 'العاشر من رمضان', subscriberLength: 7 },
  '040': { code: '040', nameEn: 'Gharbia', nameAr: 'الغربية', subscriberLength: 7 },
  '045': { code: '045', nameEn: 'Beheira', nameAr: 'البحيرة', subscriberLength: 7 },
  '046': { code: '046', nameEn: 'Matrouh', nameAr: 'مطروح', subscriberLength: 7 },
  '047': { code: '047', nameEn: 'Kafr El Sheikh', nameAr: 'كفر الشيخ', subscriberLength: 7 },
  '048': { code: '048', nameEn: 'Monufia', nameAr: 'المنوفية', subscriberLength: 7 },
  '050': { code: '050', nameEn: 'Dakahlia', nameAr: 'الدقهلية', subscriberLength: 7 },
  '055': { code: '055', nameEn: 'Ash Sharqia', nameAr: 'الشرقية', subscriberLength: 7 },
  '057': { code: '057', nameEn: 'Damietta', nameAr: 'دمياط', subscriberLength: 7 },
  '062': { code: '062', nameEn: 'Suez', nameAr: 'السويس', subscriberLength: 7 },
  '064': { code: '064', nameEn: 'Ismailia', nameAr: 'الإسماعيلية', subscriberLength: 7 },
  '065': { code: '065', nameEn: 'Red Sea', nameAr: 'البحر الأحمر', subscriberLength: 7 },
  '066': { code: '066', nameEn: 'Port Said', nameAr: 'بورسعيد', subscriberLength: 7 },
  '068': { code: '068', nameEn: 'North Sinai', nameAr: 'شمال سيناء', subscriberLength: 7 },
  '069': { code: '069', nameEn: 'South Sinai', nameAr: 'جنوب سيناء', subscriberLength: 7 },
  '082': { code: '082', nameEn: 'Beni Suef', nameAr: 'بني سويف', subscriberLength: 7 },
  '084': { code: '084', nameEn: 'Faiyum', nameAr: 'الفيوم', subscriberLength: 7 },
  '086': { code: '086', nameEn: 'Minya', nameAr: 'المنيا', subscriberLength: 7 },
  '088': { code: '088', nameEn: 'Asyut', nameAr: 'أسيوط', subscriberLength: 7 },
  '092': { code: '092', nameEn: 'New Valley', nameAr: 'الوادي الجديد', subscriberLength: 7 },
  '093': { code: '093', nameEn: 'Sohag', nameAr: 'سوهاج', subscriberLength: 7 },
  '095': { code: '095', nameEn: 'Luxor', nameAr: 'الأقصر', subscriberLength: 7 },
  '096': { code: '096', nameEn: 'Qena', nameAr: 'قنا', subscriberLength: 7 },
  '097': { code: '097', nameEn: 'Aswan', nameAr: 'أسوان', subscriberLength: 7 },
} as const;

export type LandlineAreaCode = keyof typeof EGYPT_LANDLINE_AREA_CODES;

export interface ParsedMobilePhone {
  readonly type: 'mobile';
  readonly carrier: EgyptianMobileCarrier;
  readonly prefix: '010' | '011' | '012' | '015';
  readonly local: string;
  readonly e164: string;
  readonly international: string;
  readonly readable: string;
}

export interface ParsedLandlinePhone {
  readonly type: 'landline';
  readonly area: LandlineAreaInfo;
  readonly prefix: LandlineAreaCode;
  readonly local: string;
  readonly e164: string;
  readonly international: string;
  readonly readable: string;
}

export type ParsedEgyptianPhone = ParsedMobilePhone | ParsedLandlinePhone;

function normalizeToLocalDigits(input: string): string | null {
  const cleaned = toWesternDigits(input).replace(/[\s().-]+/g, '').trim();
  if (!cleaned) {
    return null;
  }

  let digits = cleaned;
  if (digits.startsWith('+20')) {
    digits = digits.slice(3);
  } else if (digits.startsWith('0020')) {
    digits = digits.slice(4);
  } else if (digits.startsWith('20') && digits.length >= 10 && digits.length <= 13) {
    // Handle `2010...`, `20010...`, or `202...` without leading `+`
    digits = digits.slice(2);
  }

  if (!/^\d+$/.test(digits)) {
    return null;
  }

  if (!digits.startsWith('0')) {
    digits = `0${digits}`;
  }

  return digits;
}

/**
 * Parses and validates an Egyptian mobile or landline phone number.
 * Supports local (`010...`, `02...`), international (`+20...`, `0020...`, `20...`),
 * spaces/dashes/parentheses, and Arabic-Indic digits.
 */
export function parseEgyptianPhone(input: string): ParsedEgyptianPhone | null {
  const local = normalizeToLocalDigits(input);
  if (!local) {
    return null;
  }

  // Mobile: 11 digits starting with 010, 011, 012, or 015
  if (local.length === 11) {
    const prefix = local.slice(0, 3);
    const carrier = EGYPT_MOBILE_PREFIXES[prefix];
    if (carrier) {
      const national = local.slice(1); // 10 digits without leading 0
      const subscriber = local.slice(3); // 8 digits
      return {
        type: 'mobile',
        carrier,
        prefix: prefix as '010' | '011' | '012' | '015',
        local,
        e164: `+20${national}`,
        international: `+20 ${national.slice(0, 2)} ${subscriber.slice(0, 4)} ${subscriber.slice(4)}`,
        readable: `${prefix} ${subscriber.slice(0, 4)} ${subscriber.slice(4)}`,
      };
    }
    return null;
  }

  // Landline: check 2-digit area codes first (02, 03), then 3-digit area codes
  const prefix2 = local.slice(0, 2);
  if (prefix2 === '02' || prefix2 === '03') {
    const area = EGYPT_LANDLINE_AREA_CODES[prefix2];
    const subscriber = local.slice(2);
    if (subscriber.length === area.subscriberLength) {
      const national = local.slice(1);
      const formattedSub =
        subscriber.length === 8
          ? `${subscriber.slice(0, 4)} ${subscriber.slice(4)}`
          : `${subscriber.slice(0, 3)} ${subscriber.slice(3)}`;
      return {
        type: 'landline',
        area,
        prefix: prefix2,
        local,
        e164: `+20${national}`,
        international: `+20 ${prefix2.slice(1)} ${formattedSub}`,
        readable: `${prefix2} ${formattedSub}`,
      };
    }
    return null;
  }

  const prefix3 = local.slice(0, 3);
  if (prefix3 in EGYPT_LANDLINE_AREA_CODES) {
    const area = EGYPT_LANDLINE_AREA_CODES[prefix3 as LandlineAreaCode];
    const subscriber = local.slice(3);
    if (subscriber.length === area.subscriberLength) {
      const national = local.slice(1);
      const formattedSub = `${subscriber.slice(0, 3)} ${subscriber.slice(3)}`;
      return {
        type: 'landline',
        area,
        prefix: prefix3 as LandlineAreaCode,
        local,
        e164: `+20${national}`,
        international: `+20 ${prefix3.slice(1)} ${formattedSub}`,
        readable: `${prefix3} ${formattedSub}`,
      };
    }
  }

  return null;
}

/**
 * Returns `true` if the input is a valid Egyptian phone number (optionally filtered by type).
 */
export function isValidEgyptianPhone(
  input: string,
  type?: EgyptianPhoneType,
): boolean {
  const parsed = parseEgyptianPhone(input);
  if (!parsed) {
    return false;
  }
  return type ? parsed.type === type : true;
}

/**
 * Returns `true` if the input is a valid Egyptian mobile number (`010`, `011`, `012`, or `015`).
 */
export function isValidEgyptianMobile(input: string): boolean {
  return isValidEgyptianPhone(input, 'mobile');
}

/**
 * Returns `true` if the input is a valid Egyptian landline number.
 */
export function isValidEgyptianLandline(input: string): boolean {
  return isValidEgyptianPhone(input, 'landline');
}

/**
 * Formats an Egyptian phone number into the requested style, or returns `null` if invalid.
 */
export function formatEgyptianPhone(
  input: string,
  style: EgyptianPhoneFormatStyle = 'e164',
): string | null {
  const parsed = parseEgyptianPhone(input);
  if (!parsed) {
    return null;
  }
  return parsed[style];
}

/**
 * Returns the mobile carrier (`Vodafone`, `e&`, `Orange`, or `WE`) for an Egyptian
 * mobile number, or `null` if invalid or a landline.
 */
export function getMobileCarrier(input: string): EgyptianMobileCarrier | null {
  const parsed = parseEgyptianPhone(input);
  return parsed && parsed.type === 'mobile' ? parsed.carrier : null;
}
