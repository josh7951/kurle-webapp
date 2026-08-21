import { BrowserRouter, Route, Routes } from 'react-router';

import { LandingPage } from './features/landing/LandingPage';
import { SignupFlowPage } from './features/auth/SignupFlowPage';
import { SignupPage } from './features/auth/SignupPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/signup/client" element={<SignupFlowPage />} />
        <Route path="/signup/stylist" element={<SignupFlowPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
