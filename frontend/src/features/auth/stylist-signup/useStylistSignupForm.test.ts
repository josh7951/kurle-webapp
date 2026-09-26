import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useStylistSignupForm } from './useStylistSignupForm';

type Form = ReturnType<typeof useStylistSignupForm>;

function fillValidForm(result: { current: Form }) {
  act(() => {
    result.current.fields.email.setValue('stylist@example.com');
    result.current.fields.phoneNumber.setValue('(555) 123-4567');
    result.current.fields.password.setValue('Passw0rd!23');
  });

  act(() => {
    result.current.fields.confirmPassword.setValue('Passw0rd!23');
    result.current.fields.fullName.setValue('Jane Doe');
    result.current.fields.dateOfBirth.setValue('1995-06-15');
    result.current.fields.businessName.setValue('Kurle Salon');
    result.current.fields.businessAddress.setValue('1234 Kurle St, Ste 100');
    result.current.fields.businessCity.setValue('Sacramento');
    result.current.fields.businessState.setValue('CA');
    result.current.fields.businessZipCode.setValue('12345');
    result.current.terms.setAccepted(true);
  });
}

describe('useStylistSignupForm', () => {
  it('is invalid until every business field is filled', () => {
    const { result } = renderHook(() => useStylistSignupForm());

    expect(result.current.isDetailsPhaseValid).toBe(false);

    fillValidForm(result);

    expect(result.current.isDetailsPhaseValid).toBe(true);
  });

  it('builds a payload matching StylistRegisterDto', () => {
    const { result } = renderHook(() => useStylistSignupForm());

    fillValidForm(result);

    let values: ReturnType<Form['submitDetailsPhase']> = null;
    act(() => {
      values = result.current.submitDetailsPhase();
    });

    expect(values).toEqual({
      email: 'stylist@example.com',
      password: 'Passw0rd!23',
      fullName: 'Jane Doe',
      dateOfBirth: '1995-06-15',
      businessName: 'Kurle Salon',
      businessPhoneNumber: '5551234567',
      businessAddress: '1234 Kurle St, Ste 100',
      businessCity: 'Sacramento',
      businessState: 'CA',
      businessZipCode: '12345',
      acceptedTerms: true,
    });
  });

  it('trims business text and uppercases the state code', () => {
    const { result } = renderHook(() => useStylistSignupForm());

    fillValidForm(result);
    act(() => {
      result.current.fields.businessName.setValue('  Kurle Salon  ');
      result.current.fields.businessCity.setValue('  Sacramento  ');
      result.current.fields.businessState.setValue('ca');
    });

    let values: ReturnType<Form['submitDetailsPhase']> = null;
    act(() => {
      values = result.current.submitDetailsPhase();
    });

    expect(values).toMatchObject({
      businessName: 'Kurle Salon',
      businessCity: 'Sacramento',
      businessState: 'CA',
    });
  });

  it('returns null and reveals errors when the details phase is incomplete', () => {
    const { result } = renderHook(() => useStylistSignupForm());

    let values: ReturnType<Form['submitDetailsPhase']> = null;
    act(() => {
      values = result.current.submitDetailsPhase();
    });

    expect(values).toBeNull();
    expect(result.current.hasFailedSubmit).toBe(true);
    expect(result.current.fields.businessName.touched).toBe(true);
    expect(result.current.fields.businessCity.touched).toBe(true);
    expect(result.current.fields.businessState.touched).toBe(true);
    expect(result.current.terms.touched).toBe(true);
  });

  it('blocks submission when the terms are not accepted', () => {
    const { result } = renderHook(() => useStylistSignupForm());

    fillValidForm(result);
    act(() => {
      result.current.terms.setAccepted(false);
    });

    expect(result.current.isDetailsPhaseValid).toBe(false);
  });

  it('rejects a state that is not a USPS code', () => {
    const { result } = renderHook(() => useStylistSignupForm());

    fillValidForm(result);
    act(() => {
      result.current.fields.businessState.setValue('ZZ');
    });

    expect(result.current.validation.businessState.isValid).toBe(false);
    expect(result.current.isDetailsPhaseValid).toBe(false);
  });
});
