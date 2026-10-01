import { render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SignupApiError } from '../signupApi';
import { AuthProvider } from '../session/AuthProvider';

import { StylistSignupFlowPage } from './StylistSignupFlowPage';

const registerStylist = vi.hoisted(() => vi.fn());

vi.mock('../signupApi', async (importOriginal) => ({
  // Keep the real error class so `instanceof` still narrows inside the page.
  ...(await importOriginal<typeof import('../signupApi')>()),
  registerStylist,
}));

vi.mock('../session/sessionApi', () => ({
  fetchCurrentUser: vi.fn().mockResolvedValue(null),
  logout: vi.fn(),
}));

function renderPage() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <StylistSignupFlowPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function completeCredentialsPhase(user: UserEvent) {
  await user.type(screen.getByLabelText('Email'), 'stylist@example.com');
  await user.type(screen.getByLabelText('Phone Number'), '5551234567');
  await user.type(screen.getByLabelText('Password'), 'Passw0rd!23');
  await user.type(screen.getByLabelText('Confirm Password'), 'Passw0rd!23');
  await user.click(screen.getByRole('button', { name: 'Next' }));
}

async function completeDetailsPhase(user: UserEvent) {
  await user.type(screen.getByLabelText('Business Name'), 'Kurle Salon');
  await user.type(screen.getByLabelText('Full Name'), 'Jane Doe');
  await user.type(screen.getByLabelText('Date of Birth'), '1995-06-15');
  await user.type(screen.getByLabelText('Business Address'), '1234 Kurle St');
  await user.type(screen.getByLabelText('City'), 'Sacramento');
  await user.selectOptions(screen.getByLabelText('State'), 'CA');
  await user.type(screen.getByLabelText('Business Zip Code'), '12345');
  await user.click(screen.getByRole('checkbox'));
  await user.click(screen.getByRole('button', { name: 'Create Account' }));
}

describe('StylistSignupFlowPage', () => {
  beforeEach(() => {
    registerStylist.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts on the credentials phase', () => {
    renderPage();

    expect(screen.getByText('User Credentials')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.queryByLabelText('Business Name')).not.toBeInTheDocument();
  });

  it('applies the stylist colour scheme', () => {
    renderPage();

    expect(screen.getByRole('main')).toHaveClass('signup-flow-stylist');
  });

  it('keeps the user on phase 1 and shows an error when credentials are invalid', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Fix the highlighted fields to continue.',
    );
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('advances to the stylist details phase once credentials are valid', async () => {
    const user = userEvent.setup();
    renderPage();

    await completeCredentialsPhase(user);

    expect(await screen.findByText('Stylist Details')).toBeInTheDocument();
    expect(screen.getByLabelText('Business Name')).toBeInTheDocument();
  });

  it('posts the normalized payload and shows the confirmation screen', async () => {
    const user = userEvent.setup();
    registerStylist.mockResolvedValue({ id: '1' });
    renderPage();

    await completeCredentialsPhase(user);
    await completeDetailsPhase(user);

    await waitFor(() => expect(registerStylist).toHaveBeenCalledTimes(1));
    expect(registerStylist).toHaveBeenCalledWith({
      email: 'stylist@example.com',
      password: 'Passw0rd!23',
      fullName: 'Jane Doe',
      dateOfBirth: '1995-06-15',
      businessName: 'Kurle Salon',
      businessPhoneNumber: '5551234567',
      businessAddress: '1234 Kurle St',
      businessCity: 'Sacramento',
      businessState: 'CA',
      businessZipCode: '12345',
      acceptedTerms: true,
    });

    expect(await screen.findByText('Check your email')).toBeInTheDocument();
  });

  it('returns to phase 1 when the backend rejects a credential field', async () => {
    const user = userEvent.setup();
    registerStylist.mockRejectedValue(
      new SignupApiError(409, {
        message: 'Email is already registered.',
        errors: { Email: ['Email is already registered.'] },
      }),
    );
    renderPage();

    await completeCredentialsPhase(user);
    await completeDetailsPhase(user);

    expect(await screen.findByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByText('Email is already registered.')).toBeInTheDocument();
  });

  // The stylist DTO renames the account phone, so the page overrides that error key.
  it('returns to phase 1 for a BusinessPhoneNumber error', async () => {
    const user = userEvent.setup();
    registerStylist.mockRejectedValue(
      new SignupApiError(400, {
        message: 'Validation failed.',
        errors: { BusinessPhoneNumber: ['Phone number must be 10 to 15 digits.'] },
      }),
    );
    renderPage();

    await completeCredentialsPhase(user);
    await completeDetailsPhase(user);

    expect(await screen.findByLabelText('Phone Number')).toBeInTheDocument();
    expect(screen.getByText('Phone number must be 10 to 15 digits.')).toBeInTheDocument();
  });

  it('stays on phase 2 when the backend rejects a business field', async () => {
    const user = userEvent.setup();
    registerStylist.mockRejectedValue(
      new SignupApiError(400, {
        message: 'Validation failed.',
        errors: { BusinessName: ['Business name is already taken.'] },
      }),
    );
    renderPage();

    await completeCredentialsPhase(user);
    await completeDetailsPhase(user);

    expect(await screen.findByText('Business name is already taken.')).toBeInTheDocument();
    expect(screen.getByLabelText('Business Name')).toBeInTheDocument();
  });

  it('shows a generic message when the request fails outside the API contract', async () => {
    const user = userEvent.setup();
    registerStylist.mockRejectedValue(new TypeError('Failed to fetch'));
    renderPage();

    await completeCredentialsPhase(user);
    await completeDetailsPhase(user);

    expect(
      await screen.findByText('We could not create your account. Please try again.'),
    ).toBeInTheDocument();
  });

  it('does not submit when the terms are left unaccepted', async () => {
    const user = userEvent.setup();
    renderPage();

    await completeCredentialsPhase(user);

    await user.type(screen.getByLabelText('Business Name'), 'Kurle Salon');
    await user.type(screen.getByLabelText('Full Name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Date of Birth'), '1995-06-15');
    await user.type(screen.getByLabelText('Business Address'), '1234 Kurle St');
    await user.type(screen.getByLabelText('City'), 'Sacramento');
    await user.selectOptions(screen.getByLabelText('State'), 'CA');
    await user.type(screen.getByLabelText('Business Zip Code'), '12345');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(registerStylist).not.toHaveBeenCalled();
    expect(await screen.findByText('You must accept the terms to continue.')).toBeInTheDocument();
  });

  // Both phases show the same not-ready cue while their fields are incomplete.
  it('marks the submit button not-ready until the phase is valid', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByRole('button', { name: 'Next' })).toHaveAttribute(
      'data-visually-disabled',
      'true',
    );

    await completeCredentialsPhase(user);

    const createAccount = await screen.findByRole('button', { name: 'Create Account' });
    expect(createAccount).toHaveAttribute('data-visually-disabled', 'true');

    await user.type(screen.getByLabelText('Business Name'), 'Kurle Salon');
    await user.type(screen.getByLabelText('Full Name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Date of Birth'), '1995-06-15');
    await user.type(screen.getByLabelText('Business Address'), '1234 Kurle St');
    await user.type(screen.getByLabelText('City'), 'Sacramento');
    await user.selectOptions(screen.getByLabelText('State'), 'CA');
    await user.type(screen.getByLabelText('Business Zip Code'), '12345');
    await user.click(screen.getByRole('checkbox'));

    expect(createAccount).not.toHaveAttribute('data-visually-disabled');
  });

  it('accepts the terms from the modal', async () => {
    const user = userEvent.setup();
    renderPage();

    await completeCredentialsPhase(user);
    await user.click(screen.getByRole('button', { name: 'Terms and Agreement' }));
    await user.click(screen.getByRole('button', { name: 'Accept Terms' }));

    expect(screen.getByRole('checkbox')).toBeChecked();
  });
});
