import { BrowserRouter, Route, Routes } from 'react-router';

import { LandingPage } from './features/auth/LandingPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
