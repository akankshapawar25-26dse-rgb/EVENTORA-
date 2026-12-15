import React, { useEffect, useState } from 'react';
import { useEventora } from '../context/EventoraContext';
import { EVENTORA_HERO_IMAGES } from '../data/eventoraData';
import { getDashboardRoute } from '../utils/formatters';

const GOOGLE_CLIENT_ID = import.meta.env?.VITE_GOOGLE_CLIENT_ID?.trim() || '';

function GoogleSignInButton({ onCredential, onError, disabled }) {
  const [ready, setReady] = useState(false);
  const mountRef = React.useRef(null);
  const handlersRef = React.useRef({ onCredential, onError });
  handlersRef.current = { onCredential, onError };

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;
    let cancelled = false;
    const initialize = () => {
      if (cancelled || !window.google?.accounts?.id || !mountRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: ({ credential } = {}) => credential
          ? handlersRef.current.onCredential(credential)
          : handlersRef.current.onError('Google sign-in was cancelled or did not return a credential.'),
        ux_mode: 'popup',
        auto_select: false
      });
      window.google.accounts.id.renderButton(mountRef.current, { theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with', width: 320 });
      setReady(true);
    };
    if (window.google?.accounts?.id) initialize();
    else {
      let script = document.getElementById('google-identity-services');
      if (!script) {
        script = document.createElement('script');
        script.id = 'google-identity-services';
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', initialize);
      script.addEventListener('error', () => handlersRef.current.onError('Google sign-in could not be loaded. Check your connection and try again.'));
    }
    return () => { cancelled = true; };
  }, []);

  if (!GOOGLE_CLIENT_ID) return <p className="small text-secondary-ev text-center mt-3 mb-0">Google sign-in is unavailable until VITE_GOOGLE_CLIENT_ID is configured.</p>;
  return <div className={`d-flex justify-content-center mt-3 ${disabled || !ready ? 'opacity-50 pe-none' : ''}`} ref={mountRef} aria-label="Continue with Google" />;
}

export default function LoginPage({ queryString = '', navigate }) {
  const { signIn, signInGoogle, signInDemo, seedDataEnabled, requestPasswordReset, showToast } = useEventora();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const nextPath = new URLSearchParams(queryString).get('next');

  useEffect(() => {
    try {
      const remembered = localStorage.getItem('eventora_remember_email');
      if (remembered) {
        setEmail(remembered);
        setRememberMe(true);
      }
    } catch { /* Remember-me is optional when browser storage is unavailable. */ }
  }, []);

  const redirectAfterLogin = (user) => {
    if (nextPath && nextPath.startsWith('/')) {
      navigate(nextPath);
      return;
    }
    navigate(getDashboardRoute(user.role));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      if (rememberMe) localStorage.setItem('eventora_remember_email', email.trim());
      else localStorage.removeItem('eventora_remember_email');
    } catch { /* Sign-in still works if browser storage is unavailable. */ }

    try {
      const user = await signIn({ email, password });
      if (!user) return;
      showToast(`Welcome back, ${user.full_name}.`, 'success');
      redirectAfterLogin(user);
    } catch (error) {
      showToast(error.message || 'Sign-in failed. Please check your details and try again.', 'error');
    }
  };

  const quickDemoLogin = (role) => {
    const demoUser = signInDemo(role);
    if (!demoUser) return;
    showToast(`Signed in as ${demoUser.full_name} (${role} demo).`, 'success');
    redirectAfterLogin(demoUser);
  };

  const handleGoogleCredential = async (credential) => {
    setGoogleLoading(true);
    try {
      const user = await signInGoogle(credential);
      showToast(`Welcome, ${user.full_name}.`, 'success');
      redirectAfterLogin(user);
    } catch (error) {
      showToast(error.message || 'Google sign-in failed. Please try again.', 'error');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="ev-auth-wrapper">
      <div className="ev-auth-shell">
        <aside className="ev-auth-aside">
          <div>
            <img
              src={EVENTORA_HERO_IMAGES.auth}
              alt="Live event crowd"
              className="ev-auth-aside-img"
            />
            <span className="ev-eyebrow mb-3">Welcome Back</span>
            <h2>Sign in to discover and book live experiences.</h2>
            <p className="mt-2">
              Access upcoming events, manage your bookings, or host your own events from one workspace.
            </p>
            <ul className="ev-auth-feature-list">
              <li><i className="bi bi-compass" /> Full access to curated event discovery</li>
              <li><i className="bi bi-ticket-detailed" /> Instant digital passes &amp; booking history</li>
              <li><i className="bi bi-heart" /> Synced saved events across devices</li>
            </ul>
          </div>
          <div className="small text-secondary-ev pt-4">
            <i className="bi bi-shield-lock me-1" /> Demo session • Connects to Django REST API in production.
          </div>
        </aside>

        <section className="ev-auth-form-pane">
          <h1 className="h3 fw-bold mb-1">Sign in to Eventora</h1>
          <p className="text-secondary-ev small mb-4">
            Enter your credentials to continue to your account.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="loginEmail" className="form-label small fw-semibold">Email Address</label>
              <input
                id="loginEmail"
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>

            <div className="mb-3">
              <label htmlFor="loginPassword" className="form-label small fw-semibold">Password</label>
              <div className="position-relative">
                <input
                  id="loginPassword"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control pe-5 ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="ev-password-toggle"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Show or hide password"
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                </button>
                {errors.password && <div className="invalid-feedback">{errors.password}</div>}
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="form-check">
                <input
                  id="rememberMeCheck"
                  className="form-check-input"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label className="form-check-label small" htmlFor="rememberMeCheck">Remember me</label>
              </div>
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none text-accent fw-medium"
                onClick={() => setShowForgotModal(true)}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="btn-ev-primary w-100 py-2">
              <span>Sign In</span>
              <i className="bi bi-arrow-right" />
            </button>
          </form>

          <div className="text-center mt-3"><span className="small text-secondary-ev">or continue with</span></div>
          <GoogleSignInButton onCredential={handleGoogleCredential} onError={(message) => showToast(message, 'error')} disabled={googleLoading} />
          {googleLoading && <div className="small text-center text-secondary-ev mt-2" role="status">Signing in with Google…</div>}

          {seedDataEnabled && <div className="ev-demo-box mt-4">
            <div className="small fw-semibold text-dark mb-2">Quick Demo Access</div>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn-ev-outline py-1 px-3 small" onClick={() => quickDemoLogin('customer')}>
                Customer
              </button>
              <button type="button" className="btn-ev-outline py-1 px-3 small" onClick={() => quickDemoLogin('organizer')}>
                Organizer
              </button>
              <button type="button" className="btn-ev-outline py-1 px-3 small" onClick={() => quickDemoLogin('admin')}>
                Admin
              </button>
            </div>
          </div>}

          <p className="text-center small text-secondary-ev mt-4 mb-0">
            Don’t have an account?{' '}
            <a
              href="#/register"
              className="text-accent fw-semibold"
              onClick={(e) => {
                e.preventDefault();
                navigate('/register');
              }}
            >
              Create an account
            </a>
          </p>
        </section>
      </div>

      {showForgotModal && (
        <div className="ev-modal-backdrop" onClick={() => setShowForgotModal(false)}>
          <div className="ev-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Reset Password</h5>
              <button type="button" className="btn-close" onClick={() => setShowForgotModal(false)} aria-label="Close" />
            </div>
            <p className="small text-secondary-ev mb-3">
              Enter your registered email address and we’ll send password reset instructions.
            </p>
            <input
              type="email"
              className="form-control mb-3"
              placeholder="you@example.com"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
            />
            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn-ev-outline py-2 px-3" onClick={() => setShowForgotModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-ev-primary py-2 px-4"
                onClick={async () => {
                  if (!forgotEmail.trim() || !forgotEmail.includes('@')) {
                    showToast('Please enter a valid email address.', 'error');
                    return;
                  }
                  const sent = await requestPasswordReset(forgotEmail.trim());
                  if (!sent) return;
                  setShowForgotModal(false);
                  setForgotEmail('');
                }}
              >
                Send Reset Link
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
