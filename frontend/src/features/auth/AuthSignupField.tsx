import type { ComponentType, HTMLAttributes, ReactNode } from 'react';

type AuthSignupFieldProps = {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  type?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode'];
  autoComplete?: string;
  min?: string;
  max?: string;
  required?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
  icon: ComponentType<{ className?: string; size?: number; 'aria-hidden'?: boolean }>;
  isValid?: boolean;
  showValidation?: boolean;
  validationMessage?: string;
  helperText?: string;
  children?: ReactNode;
};

export function AuthSignupField({
  id,
  label,
  value,
  placeholder,
  type = 'text',
  inputMode,
  autoComplete,
  min,
  max,
  required = false,
  onChange,
  onBlur,
  icon: Icon,
  isValid,
  showValidation = false,
  validationMessage,
  helperText,
  children,
}: AuthSignupFieldProps) {
  const validationClass = showValidation ? (isValid ? 'is-valid' : 'is-invalid') : '';

  return (
    <div className="signup-field">
      <label className="signup-field-label" htmlFor={id}>
        {label}
      </label>
      {helperText ? <p className="signup-field-helper-text">{helperText}</p> : null}
      <div className={`signup-input-with-icon ${validationClass}`}>
        <Icon className="signup-input-icon" size={20} aria-hidden={true} />
        {showValidation ? (
          isValid ? (
            <span className="signup-status-icon is-valid" aria-hidden="true">
              ✓
            </span>
          ) : (
            <span className="signup-status-icon is-invalid" aria-hidden="true">
              ×
            </span>
          )
        ) : null}
        <input
          id={id}
          className={`signup-phase-input signup-phase-input-with-icon ${validationClass}`}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          min={min}
          max={max}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={showValidation && !isValid}
          required={required}
        />
      </div>
      {showValidation && !isValid && validationMessage ? (
        <p className="signup-field-message is-invalid">{validationMessage}</p>
      ) : null}
      {children}
    </div>
  );
}
