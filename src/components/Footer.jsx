import React from 'react';
import { useEventora } from '../context/EventoraContext';

export default function Footer({ navigate }) {
  const { currentUser } = useEventora();

  const scrollOrGo = (id) => {
    navigate('/');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 90);
  };

  return (
    <footer id="contact" className="ev-footer">
      <div className="container">
        <div className="row g-4 pb-5 border-bottom border-ev">
          <div className="col-lg-4">
            <a
              className="ev-brand mb-3"
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
            >
              <span className="ev-brand-mark">
                <i className="bi bi-calendar2-event" />
              </span>
              <span>Eventora</span>
            </a>
            <p className="small text-secondary-ev mb-4" style={{ maxWidth: 320 }}>
              Discover curated live events, connect with communities, and book verified tickets in seconds.
            </p>
            <div className="d-flex gap-2">
              <a href="#contact" className="ev-social-btn" aria-label="Instagram" onClick={(e) => e.preventDefault()}>
                <i className="bi bi-instagram" />
              </a>
              <a href="#contact" className="ev-social-btn" aria-label="LinkedIn" onClick={(e) => e.preventDefault()}>
                <i className="bi bi-linkedin" />
              </a>
              <a href="#contact" className="ev-social-btn" aria-label="Twitter X" onClick={(e) => e.preventDefault()}>
                <i className="bi bi-twitter-x" />
              </a>
              <a href="#contact" className="ev-social-btn" aria-label="YouTube" onClick={(e) => e.preventDefault()}>
                <i className="bi bi-youtube" />
              </a>
            </div>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <h6>Company</h6>
            <button type="button" className="ev-footer-link" onClick={() => scrollOrGo('about')}>About</button>
            <button type="button" className="ev-footer-link" onClick={() => scrollOrGo('how-it-works')}>How It Works</button>
            <button type="button" className="ev-footer-link" onClick={() => scrollOrGo('host-event')}>Host an Event</button>
            <button type="button" className="ev-footer-link" onClick={() => scrollOrGo('contact')}>Contact</button>
          </div>

          <div className="col-6 col-md-4 col-lg-3">
            <h6>Account</h6>
            {currentUser ? (
              <>
                <button type="button" className="ev-footer-link" onClick={() => navigate('/events')}>Explore Events</button>
                <button type="button" className="ev-footer-link" onClick={() => navigate('/saved-events')}>Saved Events</button>
                <button type="button" className="ev-footer-link" onClick={() => navigate('/profile')}>Account Settings</button>
              </>
            ) : (
              <>
                <button type="button" className="ev-footer-link" onClick={() => navigate('/login')}>Login</button>
                <button type="button" className="ev-footer-link" onClick={() => navigate('/register')}>Register</button>
                <button type="button" className="ev-footer-link" onClick={() => navigate('/register?role=organizer')}>Become an Organizer</button>
              </>
            )}
          </div>

          <div className="col-md-4 col-lg-3">
            <h6>Help &amp; Support</h6>
            <p className="small mb-2"><i className="bi bi-geo-alt me-2 text-accent" />BKC Innovation Hub, Mumbai</p>
            <p className="small mb-2"><i className="bi bi-envelope me-2 text-accent" />support@eventora.in</p>
            <p className="small mb-0"><i className="bi bi-telephone me-2 text-accent" />+91 22 4890 2026</p>
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center pt-4 small text-secondary-ev">
          <span>© 2026 Eventora. All rights reserved.</span>
          <span>Event Discovery &amp; Ticketing Platform</span>
        </div>
      </div>
    </footer>
  );
}
