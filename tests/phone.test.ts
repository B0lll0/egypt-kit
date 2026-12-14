import { describe, expect, it } from 'vitest';
import {
  formatEgyptianPhone,
  getMobileCarrier,
  isValidEgyptianLandline,
  isValidEgyptianMobile,
  isValidEgyptianPhone,
  parseEgyptianPhone,
} from '../src/phone.js';

describe('phone', () => {
  it('parses all four Egyptian mobile carriers in multiple input formats', () => {
    const vodafone = parseEgyptianPhone('010-1234-5678');
    expect(vodafone).toEqual({
      type: 'mobile',
      carrier: 'Vodafone',
      prefix: '010',
      local: '01012345678',
      e164: '+201012345678',
      international: '+20 10 1234 5678',
      readable: '010 1234 5678',
    });

    expect(getMobileCarrier('+20 11 9876 5432')).toBe('e&');
    expect(getMobileCarrier('00201212345678')).toBe('Orange');
    expect(getMobileCarrier('201555555555')).toBe('WE');
    expect(getMobileCarrier('+20 010 1234 5678')).toBe('Vodafone');
    expect(getMobileCarrier('٠١٢١٢٣٤٥٦٧٨')).toBe('Orange');
  });

  it('distinguishes WE mobile (015 + 8 digits) from 10th of Ramadan landline (015 + 7 digits)', () => {
    const mobile = parseEgyptianPhone('01512345678');
    expect(mobile?.type).toBe('mobile');

    const landline = parseEgyptianPhone('0151234567');
    expect(landline?.type).toBe('landline');
    if (landline?.type === 'landline') {
      expect(landline.area.nameEn).toBe('10th of Ramadan');
      expect(landline.e164).toBe('+20151234567');
    }
  });

  it('parses Cairo, Alexandria, and regional landlines', () => {
    const cairo = parseEgyptianPhone('+20 2 2345 6789');
    expect(cairo).toMatchObject({
      type: 'landline',
      prefix: '02',
      local: '0223456789',
      e164: '+20223456789',
      international: '+20 2 2345 6789',
      readable: '02 2345 6789',
    });

    const alex = parseEgyptianPhone('03 543 2109');
    expect(alex).toMatchObject({
      type: 'landline',
      prefix: '03',
      local: '035432109',
      e164: '+2035432109',
      readable: '03 543 2109',
    });

    const mansoura = parseEgyptianPhone('0502345678');
    expect(mansoura?.type).toBe('landline');
    if (mansoura?.type === 'landline') {
      expect(mansoura.area.nameEn).toBe('Dakahlia');
    }
  });

  it('validates type filters and formats numbers', () => {
    expect(isValidEgyptianMobile('01012345678')).toBe(true);
    expect(isValidEgyptianMobile('0223456789')).toBe(false);
    expect(isValidEgyptianLandline('0223456789')).toBe(true);
    expect(isValidEgyptianLandline('01012345678')).toBe(false);
    expect(isValidEgyptianPhone('01012345678')).toBe(true);
    expect(isValidEgyptianPhone('01912345678')).toBe(false);
    expect(isValidEgyptianPhone('invalid')).toBe(false);

    expect(formatEgyptianPhone('01012345678', 'e164')).toBe('+201012345678');
    expect(formatEgyptianPhone('+201012345678', 'local')).toBe('01012345678');
    expect(formatEgyptianPhone('01012345678', 'readable')).toBe('010 1234 5678');
    expect(formatEgyptianPhone('12345')).toBeNull();
  });
});
