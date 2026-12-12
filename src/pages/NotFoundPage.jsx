import React from 'react';

export default function NotFoundPage({ navigate }) {
  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else navigate('/');
  };

  return (
    <main className="ev-not-found-page">
      <section className="ev-not-found-card" aria-labelledby="not-found-title">
        <span className="ev-eyebrow">Page not found</span>
        <p className="ev-not-found-code" aria-hidden="true">404</p>
        <h1 id="not-found-title" className="ev-section-title">This page isn’t on the guest list.</h1>
        <p className="text-secondary-ev">The link may be outdated, or the page may have moved.</p>
        <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
          <button type="button" className="btn-ev-primary px-4 py-2" onClick={() => navigate('/')}>Return home</button>
          <button type="button" className="btn-ev-outline px-4 py-2" onClick={goBack}>Go back</button>
        </div>
      </section>
    </main>
  );
}
