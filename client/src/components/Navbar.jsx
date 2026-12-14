import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ health }) {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <h1>ExpenseFlow</h1>
        <p>Personal Expense &amp; Budget Management</p>
      </div>

      <div className="navbar-actions">
        <span className={`status-pill ${health.state === 'ready' ? 'ok' : ''}`}>
          {health.state === 'checking' && 'API: Checking...'}
          {health.state === 'ready' && `API: ${health.data.status} (DB: ${health.data.database})`}
          {health.state === 'error' && 'API: Offline'}
        </span>

        {isAuthenticated ? (
          <>
            <nav style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/expenses"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Expenses
              </NavLink>
              <NavLink
                to="/budget"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Budget
              </NavLink>
            </nav>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {user.name}
            </span>
            <button type="button" className="btn btn-secondary" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <nav style={{ display: 'flex', gap: '0.35rem' }}>
            <NavLink
              to="/login"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Sign in
            </NavLink>
            <NavLink
              to="/register"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Register
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  );
}
