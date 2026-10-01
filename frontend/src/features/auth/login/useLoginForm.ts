import { useSignupField, type SignupFieldState } from '../useSignupField';
import { validateEmail, type ValidationResult } from '../signupValidation';

export type LoginFormState = {
  email: SignupFieldState;
  password: SignupFieldState;
  emailValidation: ValidationResult;
  passwordValidation: ValidationResult;
  isValid: boolean;
  /** Marks both fields touched and reports whether the form may be submitted. */
  submit: () => boolean;
};

/**
 * Owns the login form's field state.
 *
 * The password is only checked for being present. Applying the registration password rules here
 * would lock out any account created under an older policy, and the server is the real authority.
 */
export function useLoginForm(): LoginFormState {
  const email = useSignupField();
  const password = useSignupField();

  const emailValidation = validateEmail(email.value);
  const passwordValidation: ValidationResult = password.value
    ? { isValid: true, message: '' }
    : { isValid: false, message: 'Enter your password.' };

  const isValid = emailValidation.isValid && passwordValidation.isValid;

  const submit = () => {
    email.markTouched();
    password.markTouched();
    return isValid;
  };

  return { email, password, emailValidation, passwordValidation, isValid, submit };
}
