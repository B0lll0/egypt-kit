import { describe, expect, it } from 'vitest';
import {
  EGYPT_GOVERNORATES,
  extractBirthDate,
  extractGender,
  extractGovernorate,
  isValidNationalId,
  maskNationalId,
  parseNationalId,
} from '../src/national-id.js';

describe('national-id', () => {
  const refDate = new Date('2026-06-15T00:00:00.000Z');

  it('parses a valid 1900s male Cairo national ID', () => {
    const result = parseNationalId('29901150101234', { referenceDate: refDate });
    expect(result.valid).toBe(true);
    if (!result.valid) return;

    expect(result.data).toMatchObject({
      id: '29901150101234',
      century: 1900,
      birthDateISO: '1999-01-15',
      birthYear: 1999,
      birthMonth: 1,
      birthDay: 15,
      age: 27,
      isAdult: true,
      governorate: { code: '01', nameEn: 'Cairo', nameAr: 'القاهرة' },
      gender: 'male',
      sequenceNumber: '0123',
      checkDigit: '4',
    });
    expect(result.data.birthDate.toISOString()).toBe('1999-01-15T00:00:00.000Z');
  });

  it('parses a valid 2000s female Alexandria national ID with spaces and Arabic digits', () => {
    const arabicId = '٣٠٥١٠٢٠ ٠٢ ٠١٢٤ ٩'; // 30510200201249 -> 2005-10-20, Alex, female
    const result = parseNationalId(arabicId, { referenceDate: refDate });
    expect(result.valid).toBe(true);
    if (!result.valid) return;

    expect(result.data.id).toBe('30510200201249');
    expect(result.data.century).toBe(2000);
    expect(result.data.birthDateISO).toBe('2005-10-20');
    expect(result.data.age).toBe(20);
    expect(result.data.isAdult).toBe(true);
    expect(result.data.governorate.nameEn).toBe('Alexandria');
    expect(result.data.gender).toBe('female');
  });

  it('supports citizens born outside Egypt (code 88) and minors', () => {
    const result = parseNationalId('31207018800125', { referenceDate: refDate });
    expect(result.valid).toBe(true);
    if (!result.valid) return;

    expect(result.data.age).toBe(13);
    expect(result.data.isAdult).toBe(false);
    expect(result.data.governorate).toEqual(EGYPT_GOVERNORATES['88']);
    expect(result.data.gender).toBe('female');
  });

  it('validates leap years properly', () => {
    expect(isValidNationalId('30002290101234', { referenceDate: refDate })).toBe(true);
    const nonLeap = parseNationalId('30102290101234', { referenceDate: refDate });
    expect(nonLeap.valid).toBe(false);
    if (!nonLeap.valid) {
      expect(nonLeap.errorCode).toBe('INVALID_BIRTH_DATE');
    }
  });

  it('rejects invalid format, century, calendar date, future date, and governorate', () => {
    const badFormat = parseNationalId('12345');
    expect(badFormat.valid).toBe(false);
    if (!badFormat.valid) expect(badFormat.errorCode).toBe('INVALID_FORMAT');

    const badCentury = parseNationalId('19901150101234', { referenceDate: refDate });
    expect(badCentury.valid).toBe(false);
    if (!badCentury.valid) expect(badCentury.errorCode).toBe('INVALID_CENTURY');

    const badMonth = parseNationalId('29913150101234', { referenceDate: refDate });
    expect(badMonth.valid).toBe(false);
    if (!badMonth.valid) expect(badMonth.errorCode).toBe('INVALID_BIRTH_DATE');

    const future = parseNationalId('32901010101234', { referenceDate: refDate });
    expect(future.valid).toBe(false);
    if (!future.valid) expect(future.errorCode).toBe('FUTURE_BIRTH_DATE');

    const futureAllowed = parseNationalId('32901010101234', {
      referenceDate: refDate,
      allowFutureDate: true,
    });
    expect(futureAllowed.valid).toBe(true);

    const badGov = parseNationalId('29901159901234', { referenceDate: refDate });
    expect(badGov.valid).toBe(false);
    if (!badGov.valid) expect(badGov.errorCode).toBe('INVALID_GOVERNORATE');
  });

  it('provides convenience extractors and masking', () => {
    const id = '29805202104571'; // 1998-05-20, Giza, male
    expect(extractBirthDate(id, { referenceDate: refDate })?.toISOString()).toBe(
      '1998-05-20T00:00:00.000Z',
    );
    expect(extractGovernorate(id, { referenceDate: refDate })?.nameEn).toBe('Giza');
    expect(extractGender(id, { referenceDate: refDate })).toBe('male');
    expect(maskNationalId(id, '*', { referenceDate: refDate })).toBe('2980520****571');
    expect(maskNationalId('invalid')).toBeNull();
  });

  it('contains all 27 Egyptian governorates plus 88', () => {
    expect(Object.keys(EGYPT_GOVERNORATES)).toHaveLength(28);
  });
});
