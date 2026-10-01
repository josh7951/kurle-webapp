import { render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SignupApiError } from '../signupApi';
import { AuthProvider } from '../session/AuthProvider';

import { ClientSignupFlowPage } from './ClientSignupFlowPage';

const registerClient = vi.hoisted(() => vi.fn());

vi.mock('../signupApi', async (importOriginal) => ({
  // Keep the real error class so `instanceof` still narrows inside the page.
  ...(await importOriginal<typeof import('../signupApi')>()),
  registerClient,
}));

vi.mock('../session/sessionApi', () => ({
  fetchCurrentUser: vi.fn().mockResolvedValue(null),
  logout: vi.fn(),
}));

function renderPage() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <ClientSignupFlowPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function completeCredentialsPhase(user: UserEvent) {
  await user.type(screen.getByLabelText('Email'), 'client@example.com');
  await user.type(screen.getByLabelText('Phone Number'), '5551234567');
  await user.type(screen.getByLabelText('Password'), 'Passw0rd!23');
  await user.type(screen.getByLabelText('Confirm Password'), 'Passw0rd!23');
  await user.click(screen.getByRole('button', { name: 'Next' }));
}

async function completeDetailsPhase(user: UserEvent) {
  await user.type(screen.getByLabelText('Full Name'), 'Jane Doe');
  await user.type(screen.getByLabelText('Display Name'), 'Jane D.');
  await user.type(screen.getByLabelText('Date of Birth'), '1995-06-15');
  await user.type(screen.getByLabelText('Zip Code'), '12345');
  await user.click(screen.getByRole('checkbox'));
  await user.click(screen.getByRole('button', { name: 'Create Account' }));
}

describe('ClientSignupFlowPage', () => {
  beforeEach(() => {
    registerClient.mockReset();
  });

  it('advances to the user details phase once credentials are valid', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByText('User Credentials')).toBeInTheDocument();

    await completeCredentialsPhase(user);

    expect(await screen.findByText('User Details')).toBeInTheDocument();
    expect(screen.getByLabelText('Display Name')).toBeInTheDocument();
  });

  it('applies the client colour scheme', () => {
    renderPage();

    expect(screen.getByRole('main')).toHaveClass('signup-flow-client');
  });

  it('posts the normalized payload and shows the confirmation screen', async () => {
    const user = userEvent.setup();
    registerClient.mockResolvedValue({ id: '1' });
    renderPage();

    await completeCredentialsPhase(user);
    await completeDetailsPhase(user);

    await waitFor(() => expect(registerClient).toHaveBeenCalledTimes(1));
    expect(registerClient).toHaveBeenCalledWith({
      email: 'client@example.com',
      phoneNumber: '5551234567',
      password: 'Passw0rd!23',
      fullName: 'Jane Doe',
      displayName: 'Jane D.',
      dateOfBirth: '1995-06-15',
      zipCode: '12345',
      acceptedTerms: true,
    });

    expect(await screen.findByText('Check your email')).toBeInTheDocument();
  });

  it('continues into the app on the session that registration established', async () => {
    const user = userEvent.setup();
    registerClient.mockResolvedValue({
      id: '11111111-1111-1111-1111-111111111111',
      email: 'client@example.com',
      fullName: 'Jane Doe',
      role: 0,
      isEmailVerified: false,
      createdAt: '2026-01-01T00:00:00Z',
    });

    render(
      <MemoryRouter initialEntries={['/signup/client']}>
        <AuthProvider>
          <Routes>
            <Route path="/signup/client" element={<ClientSignupFlowPage />} />
            <Route path="/home" element={<p>Role home</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await completeCredentialsPhase(user);
    await completeDetailsPhase(user);

    await user.click(await screen.findByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Role home')).toBeInTheDocument();
  });

  // The client DTO keeps the default credential names, unlike the stylist override.
  it('returns to phase 1 for a PhoneNumber error', async () => {
    const user = userEvent.setup();
    registerClient.mockRejectedValue(
      new SignupApiError(400, {
        message: 'Validation failed.',
        errors: { PhoneNumber: ['Phone number must be 10 to 15 digits.'] },
      }),
    );
    renderPage();

    await completeCredentialsPhase(user);
    await completeDetailsPhase(user);

    expect(await screen.findByLabelText('Phone Number')).toBeInTheDocument();
    expect(screen.getByText('Phone number must be 10 to 15 digits.')).toBeInTheDocument();
  });

  it('stays on phase 2 when the backend rejects a profile field', async () => {
    const user = userEvent.setup();
    registerClient.mockRejectedValue(
      new SignupApiError(400, {
        message: 'Validation failed.',
        errors: { DisplayName: ['Display name is already taken.'] },
      }),
    );
    renderPage();

    await completeCredentialsPhase(user);
    await completeDetailsPhase(user);

    expect(await screen.findByText('Display name is already taken.')).toBeInTheDocument();
    expect(screen.getByLabelText('Display Name')).toBeInTheDocument();
  });
});
