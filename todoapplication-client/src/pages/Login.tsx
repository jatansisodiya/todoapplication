import { Link } from 'react-router-dom';
import { useLogin } from '../hooks/useLogin';

export function Login() {
  const {
    email,
    password,
    error,
    submitting,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
  } = useLogin();

  return (
    <main className="auth-page">
      <section className="card auth-card" aria-labelledby="login-heading">
        <div className="auth-header">
          <span className="brand-badge">TM</span>
          <h1 id="login-heading" className="auth-title">
            Sign in
          </h1>
          <p className="card-subtitle">Access your Todo Management Dashboard</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email <span className="required-mark">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              className="text-input"
              placeholder="name@example.com"
              value={email}
              onChange={handleEmailChange}
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password <span className="required-mark">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              className="text-input"
              placeholder="Enter your password"
              value={password}
              onChange={handlePasswordChange}
              disabled={submitting}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </section>
    </main>
  );
}

