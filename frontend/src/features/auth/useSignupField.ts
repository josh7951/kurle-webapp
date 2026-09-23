import { useCallback, useState } from 'react';

/**
 * A single controlled text field plus the "touched" flag that decides when
 * validation feedback is allowed to appear.
 */
export type SignupFieldState = {
  value: string;
  /** True once the user has blurred the field or attempted to submit the phase. */
  touched: boolean;
  setValue: (value: string) => void;
  markTouched: () => void;
};

/**
 * Owns the state for one signup input.
 *
 * `sanitize` runs on every keystroke, so pass a stable (module-level) function
 * rather than an inline arrow to avoid rebuilding the change handler each render.
 */
export function useSignupField(
  initialValue = '',
  sanitize?: (value: string) => string,
): SignupFieldState {
  const [value, setValue] = useState(initialValue);
  const [touched, setTouched] = useState(false);

  const handleChange = useCallback(
    (next: string) => setValue(sanitize ? sanitize(next) : next),
    [sanitize],
  );

  const markTouched = useCallback(() => setTouched(true), []);

  return { value, touched, setValue: handleChange, markTouched };
}
