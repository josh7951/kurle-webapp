import { describe, expect, it } from 'vitest';

import {
  getDateOfBirthBounds,
  getPasswordRequirements,
  MAX_SIGNUP_AGE_YEARS,
  MIN_SIGNUP_AGE_YEARS,
  sanitizePhoneInput,
  sanitizeZipInput,
  toIsoDateString,
  validateDateOfBirth,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validatePhoneNumber,
  validateRequiredText,
  validateStateCode,
  validateZipCode,
  ZIP_MAX_LENGTH,
} from './signupValidation';

describe('sanitizePhoneInput', () => {
  it('keeps digits and the punctuation people type into a phone field', () => {
    expect(sanitizePhoneInput('+1 (555) 123-4567')).toBe('+1 (555) 123-4567');
  });

  it('strips letters and other stray characters', () => {
    expect(sanitizePhoneInput('555abc123!@#4567')).toBe('5551234567');
  });
});

describe('sanitizeZipInput', () => {
  it('keeps digits and the ZIP+4 separator', () => {
    expect(sanitizeZipInput('12345-6789')).toBe('12345-6789');
  });

  it('caps the value at the stored ZIP length', () => {
    expect(sanitizeZipInput('1234567890123')).toHaveLength(ZIP_MAX_LENGTH);
  });
});

describe('toIsoDateString', () => {
  // Guards the documented reason this helper exists instead of toISOString().
  it('uses local time rather than shifting to UTC', () => {
    expect(toIsoDateString(new Date(1995, 5, 15, 23, 30))).toBe('1995-06-15');
  });

  it('zero-pads single digit months and days', () => {
    expect(toIsoDateString(new Date(2001, 0, 2))).toBe('2001-01-02');
  });
});

describe('validateEmail', () => {
  it.each(['user@example.com', 'first.last+tag@sub.example.co.uk'])('accepts %s', (email) => {
    expect(validateEmail(email).isValid).toBe(true);
  });

  it.each(['', '   ', 'no-at-sign', 'missing@domain', 'spaces in@example.com'])(
    'rejects %s',
    (email) => {
      expect(validateEmail(email).isValid).toBe(false);
    },
  );

  it('rejects addresses longer than 254 characters', () => {
    const local = 'a'.repeat(250);
    expect(validateEmail(`${local}@example.com`).isValid).toBe(false);
  });

  it('reports a message whenever the value is invalid', () => {
    expect(validateEmail('').message).not.toBe('');
  });
});

describe('validatePhoneNumber', () => {
  it('accepts a formatted 10 digit number', () => {
    expect(validatePhoneNumber('(555) 123-4567').isValid).toBe(true);
  });

  it('accepts the 15 digit E.164 maximum', () => {
    expect(validatePhoneNumber('123456789012345').isValid).toBe(true);
  });

  it.each(['', '555123456', '1234567890123456'])('rejects %s', (phone) => {
    expect(validatePhoneNumber(phone).isValid).toBe(false);
  });
});

describe('getPasswordRequirements', () => {
  it('marks every requirement met for a strong password', () => {
    const requirements = getPasswordRequirements('Passw0rd!23');
    expect(requirements.every((requirement) => requirement.met)).toBe(true);
  });

  it('reports unmet requirements for a weak password', () => {
    const requirements = getPasswordRequirements('password');
    expect(requirements.some((requirement) => !requirement.met)).toBe(true);
  });
});

describe('validatePassword', () => {
  it('accepts a password meeting every requirement', () => {
    expect(validatePassword('Passw0rd!23').isValid).toBe(true);
  });

  it('accepts the 8 character minimum', () => {
    expect(validatePassword('Shrt1!Aa').isValid).toBe(true);
  });

  it.each(['', 'Shrt1!A', 'alllowercase1!', 'ALLUPPERCASE1!', 'NoDigits!!', 'NoSpecial123'])(
    'rejects %s',
    (password) => {
      expect(validatePassword(password).isValid).toBe(false);
    },
  );

  it('rejects a password over the 100 character API maximum', () => {
    expect(validatePassword(`Aa1!${'x'.repeat(100)}`).isValid).toBe(false);
  });
});

describe('validatePasswordConfirmation', () => {
  it('accepts a matching confirmation', () => {
    expect(validatePasswordConfirmation('Passw0rd!23', 'Passw0rd!23').isValid).toBe(true);
  });

  it('rejects a mismatch', () => {
    expect(validatePasswordConfirmation('Passw0rd!23', 'Passw0rd!24').isValid).toBe(false);
  });

  it('rejects an empty confirmation even when the password is empty', () => {
    expect(validatePasswordConfirmation('', '').isValid).toBe(false);
  });
});

describe('validateRequiredText', () => {
  it('accepts text with content', () => {
    expect(validateRequiredText('Kurle Salon', 'Business name').isValid).toBe(true);
  });

  it('rejects whitespace-only text and names the field', () => {
    const result = validateRequiredText('   ', 'Business name');
    expect(result.isValid).toBe(false);
    expect(result.message).toBe('Business name is required.');
  });
});

describe('validateZipCode', () => {
  it.each(['12345', '12345-6789'])('accepts %s', (zip) => {
    expect(validateZipCode(zip).isValid).toBe(true);
  });

  it.each(['', '1234', '123456', '12345-678'])('rejects %s', (zip) => {
    expect(validateZipCode(zip).isValid).toBe(false);
  });
});

describe('validateStateCode', () => {
  it.each(['CA', 'NY', 'DC', 'PR'])('accepts %s', (state) => {
    expect(validateStateCode(state).isValid).toBe(true);
  });

  it('accepts a lowercase code, matching the normalization done on submit', () => {
    expect(validateStateCode('ca').isValid).toBe(true);
  });

  it.each(['', 'ZZ', 'California', 'C'])('rejects %s', (state) => {
    expect(validateStateCode(state).isValid).toBe(false);
  });
});

describe('validateDateOfBirth', () => {
  const bounds = getDateOfBirthBounds();

  it('accepts a birth date inside the bounds', () => {
    expect(validateDateOfBirth('1995-06-15', bounds).isValid).toBe(true);
  });

  it('accepts the applicant on their eighteenth birthday', () => {
    expect(validateDateOfBirth(bounds.max, bounds).isValid).toBe(true);
  });

  it('rejects an empty value', () => {
    expect(validateDateOfBirth('', bounds).isValid).toBe(false);
  });

  it('rejects someone a day under the minimum age', () => {
    const [year, month, day] = bounds.max.split('-').map(Number);
    const dayAfterCutoff = toIsoDateString(new Date(year, month - 1, day + 1));

    expect(validateDateOfBirth(dayAfterCutoff, bounds).isValid).toBe(false);
  });

  it('rejects a birth date older than the maximum age', () => {
    expect(validateDateOfBirth('1800-01-01', bounds).isValid).toBe(false);
  });
});

describe('getDateOfBirthBounds', () => {
  it('spans the minimum to the maximum signup age', () => {
    const bounds = getDateOfBirthBounds();
    const span = Number(bounds.max.slice(0, 4)) - Number(bounds.min.slice(0, 4));

    expect(span).toBe(MAX_SIGNUP_AGE_YEARS - MIN_SIGNUP_AGE_YEARS);
    expect(bounds.min < bounds.max).toBe(true);
  });
});
