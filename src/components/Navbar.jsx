import React, { useEffect, useState } from 'react';
import { useEventora } from '../context/EventoraContext';
import { getDashboardRoute, getInitials } from '../utils/formatters';

export default function Navbar({ route, navigate }) {
  const { currentUser, logout } = useEventora();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const scrollToSection = (sectionId) => {
    setMenuOpen(false);
    if (route !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className={`navbar navbar-expand-lg sticky-top ev-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <a
          className="ev-brand"
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            goTo('/');
          }}
        >
          <span className="ev-brand-mark">
            <i className="bi bi-ticket-perforated-fill" />
          </span>
          <span>EVENTORA</span>
        </a>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle navigation"
        >
          <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} fs-2 text-dark`} />
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
            <li className="nav-item">
              <a
                className={`nav-link ${route === '/' ? 'active' : ''}`}
                href="#/"
                onClick={(e) => {
                  e.preventDefault();
                  goTo('/');
                }}
              >
                Home
              </a>
            </li>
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
            <li className="nav-item">
              <button
                type="button"
                className="nav-link btn btn-link text-decoration-none"
                onClick={() => scrollToSection('about')}
              >
                About
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className="nav-link btn btn-link text-decoration-none"
                onClick={() => scrollToSection('contact')}
              >
                Contact
              </button>
            </li>
          </ul>

          {currentUser ? (
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="ev-user-pill"
                onClick={() => goTo(getDashboardRoute(currentUser.role))}
              >
                <span className="ev-user-avatar">{getInitials(currentUser.full_name)}</span>
                <span>{currentUser.full_name.split(' ')[0]}</span>
                <span className="badge bg-secondary-subtle text-dark text-capitalize">{currentUser.role}</span>
              </button>
              <button
                type="button"
                className="btn btn-ev-outline btn-sm text-danger"
                onClick={() => {
                  logout();
                  goTo('/');
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="d-flex align-items-center gap-2">
              <a
                href="#/login"
                className="btn btn-ev-outline btn-sm px-3"
                onClick={(e) => {
                  e.preventDefault();
                  goTo('/login');
                }}
              >
                Login
              </a>
              <a
                href="#/register"
                className="btn btn-ev-primary btn-sm px-3"
                onClick={(e) => {
                  e.preventDefault();
                  goTo('/register');
                }}
              >
                Register
              </a>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
