/**
 * Root application component with routing.
 * Sets up the two main pages: RecordsPage and WorkspacePage.
 * Wraps the app with AuthProvider for permission management.
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './features/auth';
import RecordsPage from './pages/RecordsPage/RecordsPage';
import WorkspacePage from './pages/WorkspacePage/WorkspacePage';
import LoginPage from './pages/LoginPage';
import './App.css';

/**
 * Main app routes (protected by auth check)
 */
function AppRoutes() {
  const { user } = useAuth();

  // Redirect to login if not authenticated
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/records" element={<RecordsPage />} />
      <Route path="/workspace/:documentId" element={<WorkspacePage />} />
      <Route path="/" element={<Navigate to="/records" replace />} />
      <Route path="*" element={<Navigate to="/records" replace />} />
    </Routes>
  );
}

/**
 * Main App component
 */
export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}
