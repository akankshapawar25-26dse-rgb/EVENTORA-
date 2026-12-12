import React, { useState } from 'react';
import { getInitials } from '../utils/formatters';

export default function DashboardShell({
  portalLabel,
  tabs,
  activeTab,
  onSelectTab,
  user,
  onLogout,
  navigate,
  topbarSubtitle,
  topbarAction,
  extraLinks = [],
  children
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const activeTabObj = tabs.find((t) => t.id === activeTab) || tabs[0];

  return (
    <div className="ev-dashboard-body">
      <div
        className={`ev-sidebar-backdrop ${sidebarOpen ? 'show' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <div className="ev-dashboard-layout">
        <aside className={`ev-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="ev-sidebar-header">
            <a
              className="ev-brand"
              href="#/events"
              onClick={(e) => {
                e.preventDefault();
                navigate('/events');
              }}
            >
              <span className="ev-brand-mark">
                <i className="bi bi-calendar2-event" />
              </span>
              <span>Eventora</span>
            </a>
            <button
              type="button"
              className="btn btn-sm text-dark d-lg-none"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <span className="ev-sidebar-role">{portalLabel}</span>
          <nav className="ev-sidebar-nav">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`ev-sidebar-link ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(tab.id);
                  setSidebarOpen(false);
                }}
              >
                <i className={`bi ${tab.icon}`} />
                <span>{tab.label}</span>
              </button>
            ))}

            {extraLinks.map((lnk) => (
              <button
                key={lnk.path}
                type="button"
                className="ev-sidebar-link"
                onClick={() => {
                  setSidebarOpen(false);
                  navigate(lnk.path);
                }}
              >
                <i className={`bi ${lnk.icon}`} />
                <span>{lnk.label}</span>
              </button>
            ))}
          </nav>

          <div className="ev-sidebar-footer">
            <button
              type="button"
              className="ev-sidebar-link text-danger"
              onClick={() => {
                onLogout();
                navigate('/');
              }}
            >
              <i className="bi bi-box-arrow-right" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <div className="ev-dashboard-main">
          <header className="ev-topbar">
            <div className="d-flex align-items-center gap-3">
              <button
                type="button"
                className="btn-ev-outline py-1 px-2 d-lg-none"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <i className="bi bi-list fs-5" />
              </button>
              <div>
                <h1 className="h5 fw-bold mb-0">{activeTabObj?.label}</h1>
                <span className="small text-secondary-ev">{topbarSubtitle}</span>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              {topbarAction}
              <div className="ev-user-pill d-none d-sm-inline-flex">
                <span className="ev-user-avatar">{getInitials(user?.full_name)}</span>
                <span>{user?.full_name}</span>
              </div>
            </div>
          </header>

          <main className="ev-dashboard-content">
            <div key={activeTab} className="ev-dashboard-tab-content">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
