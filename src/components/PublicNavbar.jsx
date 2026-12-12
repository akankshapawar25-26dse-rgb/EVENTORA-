import React, { useEffect, useState } from 'react';
import NavbarSearch from './NavbarSearch';

export default function PublicNavbar({ route, navigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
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
      }, 90);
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

          <NavbarSearch navigate={goTo} />

          <div className="d-flex align-items-center gap-2 pt-2 pt-lg-0">
            <a
              href="#/login"
              className="btn-ev-ghost"
              onClick={(e) => {
                e.preventDefault();
                goTo('/login');
              }}
            >
              Login
            </a>
            <a
              href="#/register"
              className="btn-ev-primary"
              onClick={(e) => {
                e.preventDefault();
                goTo('/register');
              }}
            >
              Get Started
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
