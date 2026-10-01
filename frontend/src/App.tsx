import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { LandingPage } from './features/landing/LandingPage';
import { ClientSignupFlowPage } from './features/auth/client-signup/ClientSignupFlowPage';
import { SignupPage } from './features/auth/SignupPage';
import { StylistSignupFlowPage } from './features/auth/stylist-signup/StylistSignupFlowPage';
import { VerifyEmailPage } from './features/auth/verify-email/VerifyEmailPage';
import { LoginPage } from './features/auth/LoginPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/signup/client" element={<ClientSignupFlowPage />} />
        <Route path="/signup/stylist" element={<StylistSignupFlowPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
