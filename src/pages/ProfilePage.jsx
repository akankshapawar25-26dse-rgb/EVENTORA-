import React, { useState } from 'react';
import { useEventora } from '../context/EventoraContext';
import { getDashboardRoute, getInitials } from '../utils/formatters';

export default function ProfilePage({ navigate }) {
  const { currentUser, updateCurrentUserProfile, logout } = useEventora();

  const [fullName, setFullName] = useState(currentUser?.full_name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || 'Mumbai');
  const [orgName, setOrgName] = useState(currentUser?.organization_name || '');

  const handleSave = (e) => {
    e.preventDefault();
    updateCurrentUserProfile({
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      ...(currentUser?.role === 'organizer' ? { organization_name: orgName.trim() } : {})
    });
  };

  return (
    <main className="py-5 ev-page-enter">
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <span className="ev-eyebrow">Account</span>
            <h1 className="ev-section-title mb-1">Profile &amp; Settings</h1>
            <p className="text-secondary-ev mb-0">Manage your personal details and workspace access.</p>
          </div>
          <button
            type="button"
            className="btn-ev-outline"
            onClick={() => navigate(getDashboardRoute(currentUser?.role))}
          >
            Open Dashboard
          </button>
        </div>

        <div className="bg-white border border-ev rounded-4 p-4 p-md-5 shadow-xs">
          <div className="d-flex align-items-center gap-3 pb-4 mb-4 border-bottom border-ev">
            <div className="ev-user-avatar" style={{ width: 56, height: 56, fontSize: '1.15rem' }}>
              {getInitials(fullName || currentUser?.full_name)}
            </div>
            <div>
              <div className="fw-bold fs-5 text-dark">{fullName || currentUser?.full_name}</div>
              <div className="small text-secondary-ev text-capitalize">
                {currentUser?.role} Account • Member since {currentUser?.created_at || '2026'}
              </div>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone Number</label>
                <input
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">City</label>
                <input
                  type="text"
                  className="form-control"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              {currentUser?.role === 'organizer' && (
                <div className="col-12">
                  <label className="form-label small fw-semibold">Organization Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                  />
                </div>
              )}
              <div className="col-12 d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3">
                <button
                  type="button"
                  className="btn-ev-outline text-danger"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                >
                  <i className="bi bi-box-arrow-right" />
                  <span>Sign Out</span>
                </button>
                <button type="submit" className="btn-ev-primary px-4">
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
