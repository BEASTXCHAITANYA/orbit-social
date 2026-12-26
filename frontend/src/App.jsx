import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import FeedPage from './pages/FeedPage.jsx';

// Loaded only when someone opens it, which keeps the first visit lighter.
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));

export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<FeedPage />} />
        {/* Keys reset the form when switching between the two modes. */}
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
