import { BrowserRouter, Route, Routes } from 'react-router';

// Fresh rebuild of the real app. The old presentation build lives at /mock for reference.
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div>New Kurle frontend — under construction.</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
