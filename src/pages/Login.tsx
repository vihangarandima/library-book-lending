import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';

interface LocationState {
  from?: string;
}

export function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const redirectPath = state?.from || '/my-loans';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  const emailError = !email.trim()
    ? 'Enter your email address.'
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? 'Enter a valid email address.'
      : '';

  const passwordError = !password
    ? 'Enter your password.'
    : password.length < 6
      ? 'Password must be at least 6 characters.'
      : '';

  const isFormValid = !emailError && !passwordError;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ email: true, password: true });
    setServerError('');

    if (!isFormValid) return;

    setSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Sign in to ShelfSpace</h1>
        <p className="page-subtitle">
          Sign in to borrow books, view your loans, and add, edit, or delete catalogue
          records.
        </p>
      </div>

      <form className="form-card" onSubmit={(e) => void handleSubmit(e)} noValidate>
        {serverError && (
          <div className="notice-banner notice-banner-error" role="alert">
            {serverError}
          </div>
        )}

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="login-email" className="form-label">
              Email address
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
              aria-required="true"
              aria-invalid={Boolean(touched.email && emailError)}
              aria-describedby={touched.email && emailError ? 'login-email-error' : undefined}
            />
            {touched.email && emailError && (
              <p id="login-email-error" className="form-error" role="alert">
                {emailError}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="login-password" className="form-label">
              Password
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              aria-required="true"
              aria-invalid={Boolean(touched.password && passwordError)}
              aria-describedby={
                touched.password && passwordError ? 'login-password-error' : undefined
              }
            />
            {touched.password && passwordError && (
              <p id="login-password-error" className="form-error" role="alert">
                {passwordError}
              </p>
            )}
          </div>
        </div>

        <div className="form-actions">
          <Button type="submit" disabled={!isFormValid || submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setEmail('member@library.demo');
              setPassword('Password123');
              setTouched({ email: false, password: false });
              setServerError('');
            }}
          >
            Fill demo credentials
          </Button>
        </div>

        <div className="demo-box">
          <p>
            <strong>Simulated demo accounts (do not use real passwords):</strong>
          </p>
          <p>
            Member: <code>member@library.demo</code> / <code>Password123</code>
          </p>
          <p>
            Librarian: <code>librarian@library.demo</code> / <code>Password123</code>
          </p>
          <p style={{ marginTop: '0.5rem', color: 'var(--color-text-muted)' }}>
            Note: Authentication is simulated client-side using <code>localStorage</code>{' '}
            so it can run on static GitHub Pages hosting. In production, tokens should be
            validated by a backend and XSS risks mitigated (for example, using HttpOnly
            cookies).
          </p>
        </div>
      </form>
    </div>
  );
}
