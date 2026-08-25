import { Check, X } from 'lucide-react';

import type { PasswordRequirement } from '../signupValidation';

type PasswordRequirementsListProps = {
  requirements: PasswordRequirement[];
};

/** Live checklist showing which password rules the current value satisfies. */
export function PasswordRequirementsList({ requirements }: PasswordRequirementsListProps) {
  return (
    <ul
      id="signup-password-requirements"
      className="signup-password-checklist"
      aria-label="Password strength requirements"
    >
      {requirements.map((requirement) => (
        <li
          key={requirement.label}
          className={`signup-password-checklist-item ${requirement.met ? 'is-met' : 'is-unmet'}`}
        >
          {requirement.met ? (
            <Check className="signup-password-checklist-icon is-met" size={16} aria-hidden="true" />
          ) : (
            <X className="signup-password-checklist-icon is-unmet" size={16} aria-hidden="true" />
          )}
          <span>{requirement.label}</span>
          <span className="sr-only">{requirement.met ? ' met' : ' not met'}</span>
        </li>
      ))}
    </ul>
  );
}
