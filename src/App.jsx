import React, { useEffect, useState } from 'react';
import { EventoraProvider, useEventora } from './context/EventoraContext';
import PublicNavbar from './components/PublicNavbar';
import InternalNavbar from './components/InternalNavbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import EventsPage from './pages/EventsPage';
import EventDetailsPage from './pages/EventDetailsPage';
import SavedEventsPage from './pages/SavedEventsPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CustomerDashboard from './pages/CustomerDashboard';
import OrganizerDashboard from './pages/OrganizerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFoundPage from './pages/NotFoundPage';
import AppErrorBoundary from './components/AppErrorBoundary';

function getHashPath() {
  const hash = window.location.hash.replace(/^#/, '');
  return hash || '/';
}

function RouterView() {
  const { currentUser, events, loading, loadError, retryLoad, seedDataEnabled } = useEventora();
  const [fullPath, setFullPath] = useState(getHashPath);

  useEffect(() => {
    const onHashChange = () => {
      setFullPath(getHashPath());
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (to) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    if (window.location.hash === `#${normalized}`) {
      setFullPath(normalized);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = `#${normalized}`;
    }
  };

  const [path, queryString = ''] = fullPath.split('?');
  const customerExploreQuery = new URLSearchParams(queryString);
  customerExploreQuery.delete('tab');
  const customerExploreQueryString = customerExploreQuery.toString();
  const isDashboard =
    path === '/customer-dashboard' ||
    path === '/organizer-dashboard' ||
    path === '/admin-dashboard' ||
    (path === '/events' && currentUser?.role === 'customer');
  const isAuthPage = path === '/login' || path === '/register';

  if (loading) {
    return (
      <main className="ev-app-loading" role="status" aria-live="polite">
        <span className="spinner-border text-info" aria-hidden="true" />
        <span>Connecting to Eventora…</span>
      </main>
    );
  }

  const apiNotice = !seedDataEnabled && loadError ? (
    <div className="ev-api-notice" role="status">
      <span><i className="bi bi-cloud-slash me-2" />Some live data is unavailable. {loadError}</span>
      <button type="button" className="btn-ev-outline py-1 px-2 small" onClick={() => void retryLoad()}>Retry</button>
    </div>
  ) : null;

  const renderPage = () => {
    if (path === '/login') return <LoginPage queryString={queryString} navigate={navigate} />;
    if (path === '/register') return <RegisterPage queryString={queryString} navigate={navigate} />;

    if (path === '/events') {
      if (currentUser?.role === 'customer') {
        return (
          <ProtectedRoute allowedRoles={['customer']} currentPath={fullPath} navigate={navigate}>
            <CustomerDashboard
              queryString={`tab=explore${customerExploreQueryString ? `&${customerExploreQueryString}` : ''}`}
              exploreQueryString={customerExploreQueryString}
              navigate={navigate}
            />
          </ProtectedRoute>
        );
      }
      return (
        <ProtectedRoute currentPath={fullPath} navigate={navigate}>
          <EventsPage queryString={queryString} navigate={navigate} />
        </ProtectedRoute>
      );
    }

    if (path.startsWith('/event/')) {
      const id = path.replace('/event/', '');
      if (!/^\d+$/.test(id) || !events.some((event) => Number(event.event_id ?? event.id) === Number(id))) {
        return <NotFoundPage navigate={navigate} />;
      }
      return (
        <ProtectedRoute currentPath={fullPath} navigate={navigate}>
          <EventDetailsPage eventId={id} navigate={navigate} />
        </ProtectedRoute>
      );
    }

    if (path === '/saved-events') {
      return (
        <ProtectedRoute currentPath={fullPath} navigate={navigate}>
          <SavedEventsPage navigate={navigate} />
        </ProtectedRoute>
      );
    }

    if (path === '/profile') {
      return (
        <ProtectedRoute currentPath={fullPath} navigate={navigate}>
          <ProfilePage navigate={navigate} />
        </ProtectedRoute>
      );
    }

    if (path === '/customer-dashboard') {
      return (
        <ProtectedRoute allowedRoles={['customer']} currentPath={fullPath} navigate={navigate}>
          <CustomerDashboard queryString={queryString} navigate={navigate} />
        </ProtectedRoute>
      );
    }

    if (path === '/organizer-dashboard') {
      return (
        <ProtectedRoute allowedRoles={['organizer']} currentPath={fullPath} navigate={navigate}>
          <OrganizerDashboard navigate={navigate} />
        </ProtectedRoute>
      );
    }

    if (path === '/admin-dashboard') {
      return (
        <ProtectedRoute allowedRoles={['admin']} currentPath={fullPath} navigate={navigate}>
          <AdminDashboard navigate={navigate} />
        </ProtectedRoute>
      );
    }

    if (path === '/') return <HomePage navigate={navigate} />;
    return <NotFoundPage navigate={navigate} />;
  };

  if (isDashboard) {
    return <>{apiNotice}<div key={fullPath} className="ev-route-page">{renderPage()}</div></>;
  }

  const showInternalNav = Boolean(currentUser) && !isAuthPage;

  return (
    <div className={isAuthPage ? 'ev-auth-page' : ''}>
      {showInternalNav ? (
        <InternalNavbar route={path} navigate={navigate} />
      ) : (
        <PublicNavbar route={path} navigate={navigate} />
      )}
      {apiNotice}
      <div key={fullPath} className="ev-route-page">{renderPage()}</div>
      {!isAuthPage && <Footer navigate={navigate} />}
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <EventoraProvider>
        <RouterView />
      </EventoraProvider>
    </AppErrorBoundary>
  );
}
