import React, { useEffect, useState } from 'react';
import { useEventora } from '../context/EventoraContext';
import { getDashboardRoute, getInitials } from '../utils/formatters';

export default function InternalNavbar({ route, navigate }) {
  const { currentUser, logout, savedIds } = useEventora();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goTo = (path) => {
    setMenuOpen(false);
    const destination = path === '/events' && currentUser?.role === 'customer'
      ? '/customer-dashboard?tab=explore'
      : path;
    navigate(destination);
  };

  const dashboardRoute = getDashboardRoute(currentUser?.role);
  const customerPortalOptions = [
    { id: 'overview', label: 'Overview', icon: 'bi-grid-1x2' },
    { id: 'discover', label: 'Discover & Book', icon: 'bi-compass' },
    { id: 'upcoming', label: 'Upcoming & Past', icon: 'bi-calendar-check' },
    { id: 'bookings', label: 'Booking History', icon: 'bi-receipt' },
    { id: 'saved', label: 'Saved Events', icon: 'bi-heart' },
    { id: 'profile', label: 'Profile', icon: 'bi-person-circle' }
  ];

  return (
    <nav className={`navbar navbar-expand-lg sticky-top ev-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <a
          className="ev-brand"
          href="#/events"
          onClick={(e) => {
            e.preventDefault();
            goTo('/events');
          }}
        >
          <span className="ev-brand-mark">
            <i className="bi bi-calendar2-event" />
          </span>
          <span>Eventora</span>
        </a>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle navigation"
        >
          <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} fs-3 text-dark`} />
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
            <li className="nav-item">
              <a
                className={`nav-link ${route.startsWith('/events') ? 'active' : ''}`}
                href="#/events"
                onClick={(e) => {
                  e.preventDefault();
                  goTo('/events');
                }}
              >
                Explore Events
              </a>
            </li>
            {currentUser?.role === 'customer' && (
              <li className="nav-item dropdown ev-customer-portal-nav">
                <button
                  type="button"
                  className={`nav-link dropdown-toggle ${route === dashboardRoute ? 'active' : ''}`}
                  aria-expanded={portalOpen}
                  aria-haspopup="true"
                  onClick={() => setPortalOpen((open) => !open)}
                >
                  Customer Portal
                </button>
                <div className={`dropdown-menu ev-customer-portal-menu ${portalOpen ? 'show' : ''}`}>
                  {customerPortalOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className="dropdown-item d-flex align-items-center gap-2"
                      onClick={() => {
                        setPortalOpen(false);
                        goTo(`${dashboardRoute}?tab=${option.id}`);
                      }}
                    >
                      <i className={`bi ${option.icon}`} aria-hidden="true" />
                      <span>{option.label}</span>
                    </button>
                  ))}
                </div>
              </li>
            )}
            <li className="nav-item">
              <a
                className={`nav-link ${route === dashboardRoute ? 'active' : ''}`}
                href={`#${dashboardRoute}`}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(dashboardRoute);
                }}
              >
                Dashboard
              </a>
            </li>
            <li className="nav-item">
              <a
                className={`nav-link ${route === '/saved-events' ? 'active' : ''}`}
                href="#/saved-events"
                onClick={(e) => {
                  e.preventDefault();
                  goTo('/saved-events');
                }}
              >
                Saved ({savedIds.length})
              </a>
            </li>
            <li className="nav-item">
              <a
                className={`nav-link ${route === '/profile' ? 'active' : ''}`}
                href="#/profile"
                onClick={(e) => {
                  e.preventDefault();
                  goTo('/profile');
                }}
              >
                Account
              </a>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2 pt-2 pt-lg-0">
            <button
              type="button"
              className="ev-user-pill"
              onClick={() => goTo(dashboardRoute)}
            >
              <span className="ev-user-avatar">{getInitials(currentUser?.full_name)}</span>
              <span>{currentUser?.full_name?.split(' ')[0]}</span>
              <span className="badge rounded-pill bg-light text-dark border text-capitalize fw-medium">
                {currentUser?.role}
              </span>
            </button>
            <button
              type="button"
              className="btn-ev-outline py-2 px-3"
              onClick={() => {
                logout();
                goTo('/');
              }}
            >
              <i className="bi bi-box-arrow-right" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
