import type { ComponentType, HTMLInputTypeAttribute, InputHTMLAttributes, ReactNode } from 'react';

type IconComponent = ComponentType<{
  className?: string;
  size?: number;
  'aria-hidden'?: boolean;
}>;

type AuthSignupFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: IconComponent;
  placeholder?: string;
  type?: HTMLInputTypeAttribute;
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode'];
  /** Always set this; browser/password-manager autofill depends on it. */
  autoComplete?: string;
  min?: string;
  max?: string;
  maxLength?: number;
  required?: boolean;
  autoFocus?: boolean;
  onBlur?: () => void;
  /** Gates the success/error styling so untouched fields render neutrally. */
  showValidation?: boolean;
  isValid?: boolean;
  validationMessage?: string;
  helperText?: string;
  /** Extra content under the input, e.g. the password strength checklist. */
  children?: ReactNode;
};

/**
 * Labelled text input used across the signup flows.
 *
 * The component is presentational: validation state is computed by the caller
 * and passed in, so the same field renders for any rule set. Helper text and
 * the error message are wired to the input through `aria-describedby` so screen
 * readers announce them when the input receives focus.
 */
export function AuthSignupField({
  id,
  label,
  value,
  onChange,
  icon: Icon,
  placeholder,
  type = 'text',
  inputMode,
  autoComplete,
  min,
  max,
  maxLength,
  required = false,
  autoFocus = false,
  onBlur,
  showValidation = false,
  isValid = false,
  validationMessage,
  helperText,
  children,
}: AuthSignupFieldProps) {
  const isInvalid = showValidation && !isValid;
  const validationClass = showValidation ? (isValid ? 'is-valid' : 'is-invalid') : '';

  const helperTextId = `${id}-helper`;
  const messageId = `${id}-message`;
  const showMessage = isInvalid && Boolean(validationMessage);

  const describedBy =
    [helperText ? helperTextId : null, showMessage ? messageId : null].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div className="signup-field">
      <label className="signup-field-label" htmlFor={id}>
        {label}
      </label>
      {helperText ? (
        <p className="signup-field-helper-text" id={helperTextId}>
          {helperText}
        </p>
      ) : null}
      <div className={`signup-input-with-icon ${validationClass}`}>
        <Icon className="signup-input-icon" size={20} aria-hidden={true} />
        {showValidation ? (
          <span className={`signup-status-icon ${validationClass}`} aria-hidden="true">
            {isValid ? '✓' : '×'}
          </span>
        ) : null}
        <input
          id={id}
          className={`signup-phase-input signup-phase-input-with-icon ${validationClass}`}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          min={min}
          max={max}
          maxLength={maxLength}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={isInvalid}
          aria-describedby={describedBy}
          required={required}
          autoFocus={autoFocus}
        />
      </div>
      {showMessage ? (
        <p className="signup-field-message is-invalid" id={messageId}>
          {validationMessage}
        </p>
      ) : null}
      {children}
    </div>
  );
}
