import { Link } from 'react-router-dom';
import { useRegister } from '../hooks/useRegister';

export function Register() {
  const {
    fullName,
    email,
    password,
    error,
    submitting,
    handleFullNameChange,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
  } = useRegister();

  return (
    <main className="auth-page">
      <section className="card auth-card" aria-labelledby="register-heading">
        <div className="auth-header">
          <span className="brand-badge">TM</span>
          <h1 id="register-heading" className="auth-title">
            Create Account
          </h1>
          <p className="card-subtitle">Start managing your todos efficiently</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="register-name" className="form-label">
              Full Name <span className="required-mark">*</span>
            </label>
            <input
              id="register-name"
              type="text"
              className="text-input"
              placeholder="Enter your full name"
              value={fullName}
              onChange={handleFullNameChange}
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-email" className="form-label">
              Email <span className="required-mark">*</span>
            </label>
            <input
              id="register-email"
              type="email"
              className="text-input"
              placeholder="name@example.com"
              value={email}
              onChange={handleEmailChange}
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-password" className="form-label">
              Password <span className="required-mark">*</span>
            </label>
            <input
              id="register-password"
              type="password"
              className="text-input"
              placeholder="At least 6 characters"
              value={password}
              onChange={handlePasswordChange}
              disabled={submitting}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}

