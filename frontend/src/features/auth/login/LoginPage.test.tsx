import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthProvider } from '../session/AuthProvider';

import { LoginApiError } from './loginApi';
import { LoginPage } from './LoginPage';

const login = vi.hoisted(() => vi.fn());
const fetchCurrentUser = vi.hoisted(() => vi.fn());

vi.mock('./loginApi', async (importOriginal) => ({
  // Keep the real error class so `instanceof` still narrows inside the page.
  ...(await importOriginal<typeof import('./loginApi')>()),
  login,
}));

vi.mock('../session/sessionApi', () => ({
  fetchCurrentUser,
  logout: vi.fn(),
}));

const CLIENT_USER = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'client@example.com',
  fullName: 'Jane Doe',
  role: 0,
  isEmailVerified: true,
  createdAt: '2026-01-01T00:00:00Z',
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/home" element={<p>Role home</p>} />
          <Route path="/client" element={<p>Client home</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    login.mockReset();
    fetchCurrentUser.mockReset();
    fetchCurrentUser.mockResolvedValue(null);
  });

  it('does not call the API when the email is not a valid address', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), 'Passw0rd!23');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(login).not.toHaveBeenCalled();
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
  });

  it('does not call the API when the password is empty', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Email'), 'client@example.com');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(login).not.toHaveBeenCalled();
    expect(await screen.findByText('Enter your password.')).toBeInTheDocument();
  });

  it('shows the message from a rejected sign-in', async () => {
    login.mockRejectedValue(new LoginApiError(401, { message: 'Email or password is incorrect.' }));

    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Email'), 'client@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.');
  });

  it('falls back to a generic message when the request fails outright', async () => {
    login.mockRejectedValue(new TypeError('Failed to fetch'));

    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Email'), 'client@example.com');
    await user.type(screen.getByLabelText('Password'), 'Passw0rd!23');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not sign you in. Please try again.',
    );
  });

  it('explains a rate-limited attempt instead of blaming the credentials', async () => {
    // The rate limiter replies with no body, so the generic fallback would otherwise imply
    // the password was wrong.
    login.mockRejectedValue(new LoginApiError(429, {}));

    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Email'), 'client@example.com');
    await user.type(screen.getByLabelText('Password'), 'Passw0rd!23');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many sign-in attempts. Please wait a minute and try again.',
    );
  });

  it('redirects an already signed-in visitor away from the login form', async () => {
    fetchCurrentUser.mockResolvedValue(CLIENT_USER);
    renderPage();

    expect(await screen.findByText('Role home')).toBeInTheDocument();
    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument();
  });

  it('submits a trimmed email and routes to the role home on success', async () => {
    login.mockResolvedValue(CLIENT_USER);

    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Email'), '  client@example.com  ');
    await user.type(screen.getByLabelText('Password'), 'Passw0rd!23');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() =>
      expect(login).toHaveBeenCalledWith({
        email: 'client@example.com',
        password: 'Passw0rd!23',
      }),
    );

    expect(await screen.findByText('Role home')).toBeInTheDocument();
  });
});
