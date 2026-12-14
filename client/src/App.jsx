import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ExpensesPage from './pages/ExpensesPage';
import BudgetPage from './pages/BudgetPage';
import { getHealthStatus } from './services/api';

function App() {
  const { isAuthenticated, isInitializing } = useAuth();
  const [health, setHealth] = useState({ state: 'checking', data: null, error: null });

  useEffect(() => {
    let active = true;

    getHealthStatus()
      .then((data) => {
        if (active) {
          setHealth({ state: 'ready', data, error: null });
        }
      })
      .catch((err) => {
        if (active) {
          setHealth({ state: 'error', data: null, error: err.message });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (isInitializing) {
    return (
      <div className="app-container">
        <Navbar health={health} />
        <main className="card">
          <p style={{ color: 'var(--text-muted)' }}>Checking authentication status...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar health={health} />
      <main>
        <Routes>
          <Route
            path="/"
            element={isAuthenticated ? <DashboardPage /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/expenses"
            element={isAuthenticated ? <ExpensesPage /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/budget"
            element={isAuthenticated ? <BudgetPage /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
          />
          <Route
            path="/register"
            element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
