import React from 'react';

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="ev-not-found-page" role="alert">
          <section className="ev-not-found-card">
            <span className="ev-eyebrow">Something went wrong</span>
            <h1 className="ev-section-title mt-3">Eventora couldn’t load this screen.</h1>
            <p className="text-secondary-ev">Try reloading the page. If the problem continues, contact the site administrator.</p>
            <button type="button" className="btn-ev-primary px-4 py-2 mt-3" onClick={() => window.location.reload()}>Reload page</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
