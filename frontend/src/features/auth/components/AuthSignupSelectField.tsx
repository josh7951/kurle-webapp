import type { ComponentType } from 'react';
import { ChevronDown, X } from 'lucide-react';

type IconComponent = ComponentType<{
  className?: string;
  size?: number;
  'aria-hidden'?: boolean;
}>;

export type SelectOption = {
  value: string;
  label: string;
};

type AuthSignupSelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: IconComponent;
  options: SelectOption[];
  /** Shown as a disabled first entry while nothing is selected. */
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  autoFocus?: boolean;
  onBlur?: () => void;
  /** Gates the success/error styling so untouched fields render neutrally. */
  showValidation?: boolean;
  isValid?: boolean;
  validationMessage?: string;
  helperText?: string;
};

/**
 * Labelled select used across the signup flows.
 *
 * Mirrors `AuthSignupField`'s markup and accessibility wiring so a dropdown and a
 * text input line up visually and announce the same way.
 */
export function AuthSignupSelectField({
  id,
  label,
  value,
  onChange,
  icon: Icon,
  options,
  placeholder,
  autoComplete,
  required = false,
  autoFocus = false,
  onBlur,
  showValidation = false,
  isValid = false,
  validationMessage,
  helperText,
}: AuthSignupSelectFieldProps) {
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
        {isInvalid ? (
          <span className={`signup-status-icon ${validationClass}`} aria-hidden="true">
            <X size={18} strokeWidth={2.5} />
          </span>
        ) : (
          <span className="signup-select-chevron" aria-hidden="true">
            <ChevronDown size={18} />
          </span>
        )}
        <select
          id={id}
          className={`signup-phase-input signup-phase-input-with-icon signup-phase-select ${validationClass}`}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={isInvalid}
          aria-describedby={describedBy}
          required={required}
          autoFocus={autoFocus}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {showMessage ? (
        <p className="signup-field-message is-invalid" id={messageId}>
          {validationMessage}
        </p>
      ) : null}
    </div>
  );
}
