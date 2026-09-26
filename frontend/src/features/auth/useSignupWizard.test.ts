import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useSignupWizard } from './useSignupWizard';

/** Fills phase 1 with values that pass every credential rule. */
function fillValidCredentials(result: { current: ReturnType<typeof useSignupWizard> }) {
  act(() => {
    result.current.credentialFields.email.setValue('stylist@example.com');
    result.current.credentialFields.phoneNumber.setValue('(555) 123-4567');
    result.current.credentialFields.password.setValue('Passw0rd!23');
  });

  // Confirmation is compared against the password from the previous render.
  act(() => {
    result.current.credentialFields.confirmPassword.setValue('Passw0rd!23');
  });
}

describe('useSignupWizard', () => {
  it('starts on phase 1 with nothing touched or failed', () => {
    const { result } = renderHook(() => useSignupWizard());

    expect(result.current.phase).toBe(1);
    expect(result.current.hasFailedSubmit).toBe(false);
    expect(result.current.isCredentialsPhaseValid).toBe(false);
    expect(result.current.credentialFields.email.touched).toBe(false);
    expect(result.current.terms.accepted).toBe(false);
  });

  it('stays on phase 1 and reveals every error when credentials are invalid', () => {
    const { result } = renderHook(() => useSignupWizard());

    act(() => {
      result.current.submitCredentialsPhase();
    });

    expect(result.current.phase).toBe(1);
    expect(result.current.hasFailedSubmit).toBe(true);
    expect(result.current.credentialFields.email.touched).toBe(true);
    expect(result.current.credentialFields.phoneNumber.touched).toBe(true);
    expect(result.current.credentialFields.password.touched).toBe(true);
    expect(result.current.credentialFields.confirmPassword.touched).toBe(true);
  });

  it('advances to phase 2 once credentials are valid', () => {
    const { result } = renderHook(() => useSignupWizard());

    fillValidCredentials(result);
    expect(result.current.isCredentialsPhaseValid).toBe(true);

    act(() => {
      result.current.submitCredentialsPhase();
    });

    expect(result.current.phase).toBe(2);
    expect(result.current.hasFailedSubmit).toBe(false);
  });

  it('clears the failed-submit flag when navigating back to phase 1', () => {
    const { result } = renderHook(() => useSignupWizard());

    act(() => {
      result.current.submitCredentialsPhase();
    });
    expect(result.current.hasFailedSubmit).toBe(true);

    act(() => {
      result.current.goToCredentialsPhase();
    });

    expect(result.current.phase).toBe(1);
    expect(result.current.hasFailedSubmit).toBe(false);
  });

  it('sanitizes the phone field as the user types', () => {
    const { result } = renderHook(() => useSignupWizard());

    act(() => {
      result.current.credentialFields.phoneNumber.setValue('555abc123!!4567');
    });

    expect(result.current.credentialFields.phoneNumber.value).toBe('5551234567');
  });

  it('normalizes credential values for the API', () => {
    const { result } = renderHook(() => useSignupWizard());

    act(() => {
      result.current.credentialFields.email.setValue('  stylist@example.com  ');
      result.current.credentialFields.phoneNumber.setValue('(555) 123-4567');
      result.current.sharedDetailFields.fullName.setValue('  Jane Doe  ');
      result.current.sharedDetailFields.dateOfBirth.setValue('1995-06-15');
    });

    expect(result.current.credentialValues()).toEqual({
      email: 'stylist@example.com',
      phoneNumber: '5551234567',
      password: '',
      fullName: 'Jane Doe',
      dateOfBirth: '1995-06-15',
    });
  });

  it('marks the shared detail fields and terms touched together', () => {
    const { result } = renderHook(() => useSignupWizard());

    act(() => {
      result.current.markSharedDetailsTouched();
    });

    expect(result.current.sharedDetailFields.fullName.touched).toBe(true);
    expect(result.current.sharedDetailFields.dateOfBirth.touched).toBe(true);
    expect(result.current.terms.touched).toBe(true);
  });

  it('returns null and records the failure when the details phase is invalid', () => {
    const { result } = renderHook(() => useSignupWizard());

    let values: string | null = 'unset';
    act(() => {
      values = result.current.completeDetailsPhase(false, () => 'built');
    });

    expect(values).toBeNull();
    expect(result.current.hasFailedSubmit).toBe(true);
  });

  it('builds the payload only when the details phase is valid', () => {
    const { result } = renderHook(() => useSignupWizard());

    let values: string | null = null;
    act(() => {
      values = result.current.completeDetailsPhase(true, () => 'built');
    });

    expect(values).toBe('built');
    expect(result.current.hasFailedSubmit).toBe(false);
  });

  it('tracks terms acceptance', () => {
    const { result } = renderHook(() => useSignupWizard());

    act(() => {
      result.current.terms.setAccepted(true);
    });

    expect(result.current.terms.accepted).toBe(true);
    expect(result.current.terms.isValid).toBe(true);
  });
});
