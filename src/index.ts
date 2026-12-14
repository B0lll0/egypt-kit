export {
  toArabicDigits,
  toWesternDigits,
  stripTashkeel,
  stripTatweel,
  normalizeArabic,
  hasArabic,
  isArabicOnly,
} from './arabic.js';
export type {
  NormalizeArabicOptions,
  IsArabicOnlyOptions,
} from './arabic.js';

export {
  EGYPT_GOVERNORATES,
  parseNationalId,
  isValidNationalId,
  extractBirthDate,
  extractGovernorate,
  extractGender,
  maskNationalId,
} from './national-id.js';
export type {
  GovernorateCode,
  GovernorateInfo,
  Gender,
  NationalIdErrorCode,
  NationalIdOptions,
  ParsedNationalId,
  NationalIdValidationResult,
} from './national-id.js';

export {
  EGYPT_MOBILE_PREFIXES,
  EGYPT_LANDLINE_AREA_CODES,
  parseEgyptianPhone,
  isValidEgyptianPhone,
  isValidEgyptianMobile,
  isValidEgyptianLandline,
  formatEgyptianPhone,
  getMobileCarrier,
} from './phone.js';
export type {
  EgyptianMobileCarrier,
  EgyptianPhoneType,
  EgyptianPhoneFormatStyle,
  LandlineAreaCode,
  LandlineAreaInfo,
  ParsedMobilePhone,
  ParsedLandlinePhone,
  ParsedEgyptianPhone,
} from './phone.js';

export { formatEGP, parseEGP } from './currency.js';
export type { EGPSymbol, FormatEGPOptions } from './currency.js';
