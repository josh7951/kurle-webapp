import { BrowserRouter, Route, Routes } from 'react-router';

import { LandingPage } from './features/landing/LandingPage';
import { ClientSignupFlowPage } from './features/auth/client-signup/ClientSignupFlowPage';
import { SignupPage } from './features/auth/SignupPage';
import { StylistSignupFlowPage } from './features/auth/StylistSignupFlowPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/signup/client" element={<ClientSignupFlowPage />} />
        <Route path="/signup/stylist" element={<StylistSignupFlowPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
