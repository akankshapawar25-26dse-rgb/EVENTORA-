import React, { useEffect, useState } from 'react';
import { useEventora } from '../context/EventoraContext';
import { EVENTORA_HERO_IMAGES } from '../data/eventoraData';
import { getDashboardRoute } from '../utils/formatters';

export default function RegisterPage({ queryString = '', navigate }) {
  const { registerUser, showToast, seedDataEnabled } = useEventora();
  const [accountType, setAccountType] = useState('customer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const role = new URLSearchParams(queryString || '').get('role');
    if (role === 'organizer') setAccountType('organizer');
  }, [queryString]);

  const getStrength = () => {
    let score = 0;
    if (password.length >= 6) score += 25;
    if (password.length >= 9) score += 25;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 25;
    if (/[^A-Za-z0-9]/.test(password)) score += 25;
    if (score <= 25) return { score, color: '#DC2626', label: password ? 'Weak password' : '' };
    if (score <= 50) return { score, color: '#D97706', label: 'Fair password' };
    if (score <= 75) return { score, color: '#4F46E5', label: 'Good password' };
    return { score, color: '#0F9D58', label: 'Strong password' };
  };

  const strength = getStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (fullName.trim().length < 2) nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!/^[0-9+\-\s()]{8,16}$/.test(phone.trim())) nextErrors.phone = 'Enter a valid phone number.';
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    if (!confirmPassword || confirmPassword !== password) nextErrors.confirmPassword = 'Passwords do not match.';
    if (!acceptedTerms) nextErrors.terms = 'You must accept the terms to register.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const newUser = {
      user_id: Date.now(),
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role: accountType,
      organization_name: accountType === 'organizer' ? `${fullName.trim()} Events` : undefined,
      city: 'Mumbai',
      is_active: true,
      created_at: new Date().toISOString().slice(0, 10),
      ...(seedDataEnabled ? {} : { password })
    };

    try {
      const createdUser = await registerUser(newUser);
      if (!createdUser) return;
      showToast('Account created! Redirecting to your workspace...', 'success');
      navigate(getDashboardRoute(createdUser.role || newUser.role));
    } catch (error) {
      showToast(error.message || 'Registration failed. Please try again.', 'error');
    }
  };

  return (
    <main className="ev-auth-wrapper">
      <div className="ev-auth-shell">
        <aside className="ev-auth-aside">
          <div>
            <img
              src={EVENTORA_HERO_IMAGES.host}
              alt="Event conference session"
              className="ev-auth-aside-img"
            />
            <span className="ev-eyebrow mb-3">Join Eventora</span>
            <h2>One account for unforgettable experiences.</h2>
            <p className="mt-2">
              Register as a Customer to discover and book tickets, or as an Organizer to publish and manage your own events.
            </p>
            <ul className="ev-auth-feature-list">
              <li><i className="bi bi-person-check" /> Tailored Customer &amp; Organizer dashboards</li>
              <li><i className="bi bi-qr-code" /> Instant digital passes on booking</li>
              <li><i className="bi bi-lightning" /> Ready for Django + MySQL backend</li>
            </ul>
          </div>
          <div className="small text-secondary-ev pt-4">
            <i className="bi bi-database me-1" /> Compatible with Eventora_DB user &amp; profile models.
          </div>
        </aside>

        <section className="ev-auth-form-pane">
          <h1 className="h3 fw-bold mb-1">Create your account</h1>
          <p className="text-secondary-ev small mb-4">Fill in your details below to get started.</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Account Type</label>
              <div className="ev-role-selector">
                <button
                  type="button"
                  className={`ev-role-option ${accountType === 'customer' ? 'selected' : ''}`}
                  onClick={() => setAccountType('customer')}
                >
                  <i className="bi bi-person-badge" />
                  <div className="fw-semibold small text-dark">Customer</div>
                  <div className="text-secondary-ev" style={{ fontSize: '0.75rem' }}>Discover &amp; book tickets</div>
                </button>
                <button
                  type="button"
                  className={`ev-role-option ${accountType === 'organizer' ? 'selected' : ''}`}
                  onClick={() => setAccountType('organizer')}
                >
                  <i className="bi bi-calendar2-plus" />
                  <div className="fw-semibold small text-dark">Organizer</div>
                  <div className="text-secondary-ev" style={{ fontSize: '0.75rem' }}>Host &amp; manage events</div>
                </button>
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="regFullName" className="form-label small fw-semibold">Full Name</label>
              <input
                id="regFullName"
                type="text"
                className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                placeholder="e.g. Aarav Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
            </div>

            <div className="row g-3 mb-3">
              <div className="col-sm-6">
                <label htmlFor="regEmail" className="form-label small fw-semibold">Email Address</label>
                <input
                  id="regEmail"
                  type="email"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>
              <div className="col-sm-6">
                <label htmlFor="regPhone" className="form-label small fw-semibold">Phone Number</label>
                <input
                  id="regPhone"
                  type="tel"
                  className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                  placeholder="+91 98201 44510"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-sm-6">
                <label htmlFor="regPassword" className="form-label small fw-semibold">Password</label>
                <div className="position-relative">
                  <input
                    id="regPassword"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control pe-5 ${errors.password ? 'is-invalid' : ''}`}
                    placeholder="Min. 6 characters"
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
                {password && (
                  <>
                    <div className="ev-strength-bar">
                      <div className="ev-strength-fill" style={{ width: `${strength.score}%`, backgroundColor: strength.color }} />
                    </div>
                    <div className="small mt-1" style={{ fontSize: '0.75rem', color: strength.color }}>
                      {strength.label}
                    </div>
                  </>
                )}
              </div>

              <div className="col-sm-6">
                <label htmlFor="regConfirmPassword" className="form-label small fw-semibold">Confirm Password</label>
                <div className="position-relative">
                  <input
                    id="regConfirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    className={`form-control pe-5 ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="ev-password-toggle"
                    onClick={() => setShowConfirm((s) => !s)}
                    aria-label="Show or hide confirm password"
                  >
                    <i className={`bi ${showConfirm ? 'bi-eye-slash' : 'bi-eye'}`} />
                  </button>
                  {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                </div>
              </div>
            </div>

            <div className="form-check mb-4">
              <input
                id="regTerms"
                type="checkbox"
                className={`form-check-input ${errors.terms ? 'is-invalid' : ''}`}
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
              />
              <label htmlFor="regTerms" className="form-check-label small text-secondary-ev">
                I agree to the Eventora Terms of Service and Privacy Policy.
              </label>
              {errors.terms && <div className="invalid-feedback d-block">{errors.terms}</div>}
            </div>

            <button type="submit" className="btn-ev-primary w-100 py-2">
              <span>Create Account</span>
              <i className="bi bi-arrow-right" />
            </button>
          </form>

          <p className="text-center small text-secondary-ev mt-4 mb-0">
            Already have an account?{' '}
            <a
              href="#/login"
              className="text-accent fw-semibold"
              onClick={(e) => {
                e.preventDefault();
                navigate('/login');
              }}
            >
              Sign in
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}
