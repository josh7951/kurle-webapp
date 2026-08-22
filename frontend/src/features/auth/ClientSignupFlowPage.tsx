import { useState } from 'react';
import { Apple, Cake, Check, Compass, Lock, Mail, Phone, ShieldCheck, User, X } from 'lucide-react';
import { Link } from 'react-router';

import { AuthSignupField } from './AuthSignupField';
import { TermsAgreementModal } from './TermsAgreementModal';
import { BrandLogo } from '../shared/BrandLogo';

export function ClientSignupFlowPage() {
    const [phase, setPhase] = useState<1 | 2>(1);
    const [email, setEmail] = useState('');
    const [emailTouched, setEmailTouched] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [phoneTouched, setPhoneTouched] = useState(false);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [firstNameTouched, setFirstNameTouched] = useState(false);
    const [lastName, setLastName] = useState('');
    const [lastNameTouched, setLastNameTouched] = useState(false);
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [dateOfBirthTouched, setDateOfBirthTouched] = useState(false);
    const [zipCode, setZipCode] = useState('');
    const [zipCodeTouched, setZipCodeTouched] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [termsTouched, setTermsTouched] = useState(false);
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

    const isFirstNameValid = firstName.trim().length > 0;
    const isLastNameValid = lastName.trim().length > 0;
    const showFirstNameValidation = firstNameTouched;
    const showLastNameValidation = lastNameTouched;
    const firstNameValidationMessage = isFirstNameValid ? '' : 'First name is required.';
    const lastNameValidationMessage = isLastNameValid ? '' : 'Last name is required.';
    const isZipCodeValid = /^\d{5}(-\d{4})?$/.test(zipCode.trim());
    const showZipCodeValidation = zipCodeTouched;
    const zipCodeValidationMessage = zipCode.trim().length === 0 ? 'Zip code is required.' : isZipCodeValid ? '' : 'Enter a valid 5-digit ZIP code.';
    const isTermsValid = acceptedTerms;
    const showTermsValidation = termsTouched;

    const formatAsIsoDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const today = new Date();
    const maxDateOfBirthDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    const minDateOfBirthDate = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate());
    const maxDateOfBirth = formatAsIsoDate(maxDateOfBirthDate);
    const minDateOfBirth = formatAsIsoDate(minDateOfBirthDate);

    const hasDateOfBirth = dateOfBirth.trim().length > 0;
    const isDateOfBirthInRange = hasDateOfBirth && dateOfBirth >= minDateOfBirth && dateOfBirth <= maxDateOfBirth;
    const isDateOfBirthValid = hasDateOfBirth && isDateOfBirthInRange;
    const showDateOfBirthValidation = dateOfBirthTouched;
    const dateOfBirthValidationMessage = !hasDateOfBirth
        ? 'Date of birth is required.'
        : dateOfBirth > maxDateOfBirth
            ? 'You must be 18 or older to sign up.'
            : dateOfBirth < minDateOfBirth
                ? 'Enter a valid birth date.'
                : '';

    // Allow phone formatting characters while blocking letters/symbols.
    const sanitizePhoneInput = (value: string) => value.replace(/[^\d\s()+-]/g, '');
    // Allow the optional ZIP+4 hyphen while blocking letters/symbols.
    const sanitizeZipInput = (value: string) => value.replace(/[^\d-]/g, '');

    const normalizedPhone = phoneNumber.replace(/\D/g, '');
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const showEmailValidation = emailTouched && email.length > 0;
    const emailValidationMessage = isEmailValid ? '' : 'Enter a valid email address.';
    const isPhoneValid = normalizedPhone.length >= 10;
    const showPhoneValidation = phoneTouched && phoneNumber.length > 0;
    const phoneValidationMessage = isPhoneValid ? '' : 'Enter a valid phone number.';
    const passwordRequirements = [
        { label: 'At least 8 characters', met: password.length >= 8 },
        { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
        { label: 'One lowercase letter', met: /[a-z]/.test(password) },
        { label: 'One number', met: /\d/.test(password) },
        { label: 'One special character', met: /[^A-Za-z0-9]/.test(password) },
    ];
    const isPasswordValid = passwordRequirements.every((requirement) => requirement.met);
    const showPasswordValidation = password.length > 0;
    const passwordValidationMessage = isPasswordValid ? '' : 'Password does not meet the required strength.';
    const isConfirmPasswordValid = confirmPassword.length > 0 && confirmPassword === password;
    const showConfirmPasswordValidation = confirmPassword.length > 0;
    const confirmPasswordValidationMessage = isConfirmPasswordValid ? '' : 'Passwords do not match.';

    const isPhaseOneValid = isEmailValid && isPhoneValid && isPasswordValid && isConfirmPasswordValid;
    const isPhaseTwoValid = isFirstNameValid && isLastNameValid && isDateOfBirthValid && isZipCodeValid && isTermsValid;

    const closeTermsModal = () => setIsTermsModalOpen(false);
    const acceptTermsFromModal = () => {
        setAcceptedTerms(true);
        setTermsTouched(true);
        setIsTermsModalOpen(false);
    };

    return (
        <main className="signup-flow-page signup-flow-client" aria-labelledby="signup-flow-heading">
            <div className="signup-flow-panel">
                <div className="signup-page-header">
                    <Link className="signup-back-link" to="/signup" aria-label="Back to home">
                        <span aria-hidden="true">&larr;</span> Back
                    </Link>
                    <BrandLogo className="signup-brand" imageClassName="signup-brand-image" />
                </div>
                <h1 id="signup-flow-heading" className="signup-client-title">Sign Up</h1>
                <p className="signup-client-subtitle">{phase === 1 ? 'User Credentials' : 'User Details'}</p>

                <div className="signup-phase-indicator" aria-hidden="true">
                    <span className={`signup-phase-dot ${phase === 1 ? 'is-active' : 'is-complete'}`}>
                        {phase === 2 ? <Check className="signup-phase-dot-icon" size={14} aria-hidden="true" /> : '1'}
                    </span>
                    <span className={`signup-phase-dot ${phase === 2 ? 'is-active' : ''}`}>2</span>
                </div>

                {phase === 1 ? (
                    <form
                        className="signup-phase-form"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (!isPhaseOneValid) {
                                setEmailTouched(true);
                                setPhoneTouched(true);
                                return;
                            }
                            setPhase(2);
                        }}
                        noValidate
                    >
                        <AuthSignupField
                            id="signup-email"
                            label="Email"
                            icon={Mail}
                            type="email"
                            placeholder="example@kurleuni.com"
                            value={email}
                            onChange={setEmail}
                            onBlur={() => setEmailTouched(true)}
                            showValidation={showEmailValidation}
                            isValid={isEmailValid}
                            validationMessage={emailValidationMessage}
                            required
                        />
                        <AuthSignupField
                            id="signup-phone"
                            label="Phone Number"
                            icon={Phone}
                            type="tel"
                            inputMode="tel"
                            placeholder="(123) 456-7890"
                            value={phoneNumber}
                            onChange={(value) => setPhoneNumber(sanitizePhoneInput(value))}
                            onBlur={() => setPhoneTouched(true)}
                            showValidation={showPhoneValidation}
                            isValid={isPhoneValid}
                            validationMessage={phoneValidationMessage}
                            required
                        />
                        <AuthSignupField
                            id="signup-password"
                            label="Password"
                            icon={Lock}
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={setPassword}
                            showValidation={showPasswordValidation}
                            isValid={isPasswordValid}
                            validationMessage={passwordValidationMessage}
                            required
                        >
                            {!isPasswordValid && showPasswordValidation ? (
                                <ul className="signup-password-checklist" aria-label="Password strength requirements">
                                    {passwordRequirements.map((requirement) => (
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
                                        </li>
                                    ))}
                                </ul>
                            ) : null}
                        </AuthSignupField>
                        <AuthSignupField
                            id="signup-confirm-password"
                            label="Confirm Password"
                            icon={ShieldCheck}
                            type="password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange={setConfirmPassword}
                            showValidation={showConfirmPasswordValidation}
                            isValid={isConfirmPasswordValid}
                            validationMessage={confirmPasswordValidationMessage}
                            required
                        />

                        <button className="signup-flow-button" type="submit" disabled={!isPhaseOneValid}>
                            Next
                        </button>
                    </form>
                ) : (
                    <form
                        className="signup-phase-form"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (!isPhaseTwoValid) {
                                setFirstNameTouched(true);
                                setLastNameTouched(true);
                                setDateOfBirthTouched(true);
                                setZipCodeTouched(true);
                                setTermsTouched(true);
                                return;
                            }
                            // Handle final submission here
                        }}
                        noValidate
                    >
                        <AuthSignupField
                            id="signup-firstname"
                            label="First Name"
                            icon={User}
                            type="text"
                            placeholder="Jane"
                            value={firstName}
                            onChange={setFirstName}
                            onBlur={() => setFirstNameTouched(true)}
                            showValidation={showFirstNameValidation}
                            isValid={isFirstNameValid}
                            validationMessage={firstNameValidationMessage}
                            required
                        />
                        <AuthSignupField
                            id="signup-lastname"
                            label="Last Name"
                            icon={User}
                            type="text"
                            placeholder="Doe"
                            value={lastName}
                            onChange={setLastName}
                            onBlur={() => setLastNameTouched(true)}
                            showValidation={showLastNameValidation}
                            isValid={isLastNameValid}
                            validationMessage={lastNameValidationMessage}
                            required
                        />
                        <AuthSignupField
                            id="signup-date-of-birth"
                            label="Date of Birth"
                            icon={Cake}
                            type="date"
                            placeholder=""
                            value={dateOfBirth}
                            onChange={setDateOfBirth}
                            onBlur={() => setDateOfBirthTouched(true)}
                            showValidation={showDateOfBirthValidation}
                            isValid={isDateOfBirthValid}
                            validationMessage={dateOfBirthValidationMessage}
                            helperText="Must be 18+ to create an account"
                            min={minDateOfBirth}
                            max={maxDateOfBirth}
                            required
                        />
                        <AuthSignupField 
                            id="signup-zipcode"
                            label="Zip Code"
                            icon={Compass}
                            type="text"
                            inputMode="numeric"
                            placeholder="12345"
                            value={zipCode}
                            onChange={(value) => setZipCode(sanitizeZipInput(value))}
                            onBlur={() => setZipCodeTouched(true)}
                            showValidation={showZipCodeValidation}
                            isValid={isZipCodeValid}
                            validationMessage={zipCodeValidationMessage}
                            helperText="Enter your primary ZIP code so we can recommend stylists near you."
                            required
                        />

                        <div className="signup-terms-field">
                            <label className="signup-terms-label" htmlFor="signup-terms">
                                <input
                                    id="signup-terms"
                                    type="checkbox"
                                    checked={acceptedTerms}
                                    onChange={(event) => setAcceptedTerms(event.target.checked)}
                                    onBlur={() => setTermsTouched(true)}
                                    required
                                />
                                <span>
                                    I agree to the{' '}
                                    <button
                                        className="signup-terms-link"
                                        type="button"
                                        onClick={(event) => {
                                            event.preventDefault();
                                            setIsTermsModalOpen(true);
                                        }}
                                    >
                                        Terms and Agreement
                                    </button>
                                    .
                                </span>
                            </label>
                            {showTermsValidation && !isTermsValid ? (
                                <p className="signup-field-message is-invalid">You must accept the terms to continue.</p>
                            ) : null}
                        </div>

                        <div className="signup-flow-actions">
                            <button className="signup-phase-back-link" type="button" onClick={() => setPhase(1)}>
                                &larr; Back to User Credentials
                            </button>
                            <button className="signup-flow-button" type="submit" disabled={!isPhaseTwoValid}>
                                Create Account
                            </button>
                        </div>
                    </form>
                )}
                <div className="signup-social-section" aria-label="One click sign in options">
                    <p className="signup-social-label">Or Sign in With:</p>
                    <div className="signup-social-buttons">
                        <button className="signup-social-button" type="button" aria-label="Continue with Google">
                            <span className="signup-social-google-glyph" aria-hidden="true">
                                G
                            </span>
                        </button>
                        <button className="signup-social-button" type="button" aria-label="Continue with Apple">
                            <Apple size={28} strokeWidth={2.3} aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <p className="signup-login-prompt">
                    Already have an account?{' '}
                    <Link className="signup-login-link" to="/login">
                        Login
                    </Link>
                </p>
            </div>

            <TermsAgreementModal
                isOpen={isTermsModalOpen}
                onClose={closeTermsModal}
                onAccept={acceptTermsFromModal}
            />
        </main>
    );
}