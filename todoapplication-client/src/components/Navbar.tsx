import { useAuth } from '../context/authContextLogic';

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="brand-badge">TM</span>
          <div>
            <h1 className="brand-title">Todo Management</h1>
            <p className="brand-subtitle">React + .NET Core + MSSQL</p>
          </div>
        </div>
        {user && (
          <div className="navbar-actions">
            <div className="navbar-user">
              <span className="user-dot" />
              <span>{user.fullName}</span>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
