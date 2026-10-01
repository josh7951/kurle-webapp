import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { LandingPage } from './features/landing/LandingPage';
import { AdminHomePage } from './features/admin/AdminHomePage';
import { ClientSignupFlowPage } from './features/auth/client-signup/ClientSignupFlowPage';
import { LoginPage } from './features/auth/login/LoginPage';
import { AuthProvider } from './features/auth/session/AuthProvider';
import { RequireAuth } from './features/auth/session/RequireAuth';
import { RequireRole } from './features/auth/session/RequireRole';
import { RoleHomeRedirect } from './features/auth/session/RoleHomeRedirect';
import { SignupPage } from './features/auth/SignupPage';
import { StylistSignupFlowPage } from './features/auth/stylist-signup/StylistSignupFlowPage';
import { VerifyEmailPage } from './features/auth/verify-email/VerifyEmailPage';
import { ClientHomePage } from './features/client/ClientHomePage';
import { StylistHomePage } from './features/stylist/StylistHomePage';

function App() {
  return (
    <BrowserRouter>
      {/* Inside the router: the provider's children use Navigate and useLocation. */}
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/signup/client" element={<ClientSignupFlowPage />} />
          <Route path="/signup/stylist" element={<StylistSignupFlowPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Signed in */}
          <Route element={<RequireAuth />}>
            <Route path="/home" element={<RoleHomeRedirect />} />
            <Route element={<RequireRole allow={['client']} />}>
              <Route path="/client" element={<ClientHomePage />} />
            </Route>
            <Route element={<RequireRole allow={['stylist']} />}>
              <Route path="/stylist" element={<StylistHomePage />} />
            </Route>
            <Route element={<RequireRole allow={['admin']} />}>
              <Route path="/admin" element={<AdminHomePage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
