import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useClientSignupForm } from './useClientSignupForm';

type Form = ReturnType<typeof useClientSignupForm>;

function fillValidForm(result: { current: Form }) {
  act(() => {
    result.current.fields.email.setValue('client@example.com');
    result.current.fields.phoneNumber.setValue('(555) 123-4567');
    result.current.fields.password.setValue('Passw0rd!23');
  });

  act(() => {
    result.current.fields.confirmPassword.setValue('Passw0rd!23');
    result.current.fields.fullName.setValue('Jane Doe');
    result.current.fields.displayName.setValue('Jane D.');
    result.current.fields.dateOfBirth.setValue('1995-06-15');
    result.current.fields.zipCode.setValue('12345');
    result.current.terms.setAccepted(true);
  });
}

describe('useClientSignupForm', () => {
  it('is invalid until every detail field is filled', () => {
    const { result } = renderHook(() => useClientSignupForm());

    expect(result.current.isDetailsPhaseValid).toBe(false);

    fillValidForm(result);

    expect(result.current.isDetailsPhaseValid).toBe(true);
  });

  it('builds a payload matching ClientRegisterDto', () => {
    const { result } = renderHook(() => useClientSignupForm());

    fillValidForm(result);

    let values: ReturnType<Form['submitDetailsPhase']> = null;
    act(() => {
      values = result.current.submitDetailsPhase();
    });

    // Unlike the stylist payload, the client posts `phoneNumber`/`zipCode` unprefixed.
    expect(values).toEqual({
      email: 'client@example.com',
      phoneNumber: '5551234567',
      password: 'Passw0rd!23',
      fullName: 'Jane Doe',
      displayName: 'Jane D.',
      dateOfBirth: '1995-06-15',
      zipCode: '12345',
      acceptedTerms: true,
    });
  });

  it('trims user-supplied text', () => {
    const { result } = renderHook(() => useClientSignupForm());

    fillValidForm(result);
    act(() => {
      result.current.fields.email.setValue('  client@example.com  ');
      result.current.fields.fullName.setValue('  Jane Doe  ');
      result.current.fields.displayName.setValue('  Jane D.  ');
    });

    let values: ReturnType<Form['submitDetailsPhase']> = null;
    act(() => {
      values = result.current.submitDetailsPhase();
    });

    expect(values).toMatchObject({
      email: 'client@example.com',
      fullName: 'Jane Doe',
      displayName: 'Jane D.',
    });
  });

  it('returns null and reveals errors when the details phase is incomplete', () => {
    const { result } = renderHook(() => useClientSignupForm());

    let values: ReturnType<Form['submitDetailsPhase']> = null;
    act(() => {
      values = result.current.submitDetailsPhase();
    });

    expect(values).toBeNull();
    expect(result.current.hasFailedSubmit).toBe(true);
    expect(result.current.fields.fullName.touched).toBe(true);
    expect(result.current.fields.displayName.touched).toBe(true);
    expect(result.current.fields.dateOfBirth.touched).toBe(true);
    expect(result.current.fields.zipCode.touched).toBe(true);
    expect(result.current.terms.touched).toBe(true);
  });

  it('blocks submission when the terms are not accepted', () => {
    const { result } = renderHook(() => useClientSignupForm());

    fillValidForm(result);
    act(() => {
      result.current.terms.setAccepted(false);
    });

    expect(result.current.isDetailsPhaseValid).toBe(false);
  });

  it('rejects a malformed zip code', () => {
    const { result } = renderHook(() => useClientSignupForm());

    fillValidForm(result);
    act(() => {
      result.current.fields.zipCode.setValue('123');
    });

    expect(result.current.validation.zipCode.isValid).toBe(false);
    expect(result.current.isDetailsPhaseValid).toBe(false);
  });

  it('rejects an applicant under the minimum age', () => {
    const { result } = renderHook(() => useClientSignupForm());

    fillValidForm(result);

    const [year, month, day] = result.current.dateOfBirthBounds.max.split('-').map(Number);
    const dayAfterCutoff = new Date(year, month - 1, day + 1);
    const iso = `${dayAfterCutoff.getFullYear()}-${String(dayAfterCutoff.getMonth() + 1).padStart(2, '0')}-${String(dayAfterCutoff.getDate()).padStart(2, '0')}`;

    act(() => {
      result.current.fields.dateOfBirth.setValue(iso);
    });

    expect(result.current.validation.dateOfBirth.isValid).toBe(false);
    expect(result.current.isDetailsPhaseValid).toBe(false);
  });

  it('keeps the credentials phase independent of the details phase', () => {
    const { result } = renderHook(() => useClientSignupForm());

    act(() => {
      result.current.fields.email.setValue('client@example.com');
      result.current.fields.phoneNumber.setValue('5551234567');
      result.current.fields.password.setValue('Passw0rd!23');
    });
    act(() => {
      result.current.fields.confirmPassword.setValue('Passw0rd!23');
    });

    expect(result.current.isCredentialsPhaseValid).toBe(true);
    expect(result.current.isDetailsPhaseValid).toBe(false);

    act(() => {
      result.current.submitCredentialsPhase();
    });

    expect(result.current.phase).toBe(2);
  });
});
