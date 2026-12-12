import React, { useRef, useState } from 'react';
import DashboardShell from '../components/DashboardShell';
import EventCard from '../components/EventCard';
import EventsPage from './EventsPage';
import { useEventora } from '../context/EventoraContext';
import { formatCurrency, formatDate } from '../utils/formatters';

const CUSTOMER_TABS = [
  { id: 'overview', label: 'Overview', icon: 'bi-grid-1x2' },
  { id: 'discover', label: 'Discover & Book', icon: 'bi-compass' },
  { id: 'explore', label: 'Explore Events', icon: 'bi-search' },
  { id: 'upcoming', label: 'Upcoming & Past', icon: 'bi-calendar-check' },
  { id: 'bookings', label: 'Booking History', icon: 'bi-receipt' },
  { id: 'saved', label: 'Saved Events', icon: 'bi-heart' },
  { id: 'profile', label: 'Profile', icon: 'bi-person-circle' }
];

export default function CustomerDashboard({ queryString = '', exploreQueryString = '', navigate }) {
  const {
    events,
    bookings,
    users,
    categories,
    savedIds,
    currentUser,
    toggleBookingStatus,
    updateCurrentUserProfile,
    logout,
    showToast
  } = useEventora();

  const requestedTab = new URLSearchParams(queryString).get('tab');
  const queryFilters = new URLSearchParams(queryString);
  queryFilters.delete('tab');
  const activeExploreQuery = exploreQueryString || queryFilters.toString();
  const initialTab = CUSTOMER_TABS.some((tab) => tab.id === requestedTab) ? requestedTab : 'overview';
  const [activeTab, setActiveTabState] = useState(initialTab);
  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    navigate(`/customer-dashboard?tab=${encodeURIComponent(tab)}`);
  };
  const [selectedPass, setSelectedPass] = useState(null);
  const [discoverSearch, setDiscoverSearch] = useState('');
  const [discoverCategory, setDiscoverCategory] = useState('');
  const upcomingPassesRef = useRef(null);

  const activeUser =
    currentUser && currentUser.role === 'customer'
      ? currentUser
      : users.find((u) => u.role === 'customer') || users[0];

  const [profName, setProfName] = useState(activeUser.full_name || '');
  const [profEmail, setProfEmail] = useState(activeUser.email || '');
  const [profPhone, setProfPhone] = useState(activeUser.phone || '');
  const [profCity, setProfCity] = useState(activeUser.city || 'Mumbai');

  const now = new Date();
  const upcomingBookings = bookings.filter((b) => new Date(b.event_date) >= now && b.status !== 'cancelled');
  const pastBookings = bookings.filter((b) => new Date(b.event_date) < now && b.status !== 'cancelled');
  const savedEvents = events.filter((ev) => savedIds.includes(Number(ev.event_id)));
  const discoverEvents = events.filter((ev) => {
    if (ev.status === 'draft' || ev.status === 'suspended') return false;
    const q = discoverSearch.trim().toLowerCase();
    if (q && !`${ev.title} ${ev.venue} ${ev.city} ${ev.category}`.toLowerCase().includes(q)) return false;
    if (discoverCategory && ev.category !== discoverCategory) return false;
    return true;
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateCurrentUserProfile({
      full_name: profName.trim(),
      email: profEmail.trim(),
      phone: profPhone.trim(),
      city: profCity.trim()
    });
  };

  return (
    <DashboardShell
      portalLabel="Customer Portal"
      tabs={CUSTOMER_TABS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      user={{ ...activeUser, full_name: profName || activeUser.full_name }}
      onLogout={logout}
      navigate={navigate}
      topbarSubtitle="Your tickets, saved events & account"
      topbarAction={
        <button type="button" className="btn-ev-primary py-2 px-3 small" onClick={() => setActiveTab('explore')}>
          <i className="bi bi-search" />
          <span>Find Events</span>
        </button>
      }
    >
      {activeTab === 'explore' && (
        <EventsPage queryString={activeExploreQuery} navigate={navigate} embedded />
      )}

      {/* Overview */}
      {activeTab === 'overview' && (
        <>
          <div className="ev-panel ev-customer-welcome mb-3">
            <div className="row align-items-center g-3">
              <div className="col-md-8">
                <span className="ev-eyebrow mb-2">Welcome Back</span>
                <h2 className="h4 fw-bold mb-1">Hello, {(profName || activeUser.full_name).split(' ')[0]}</h2>
                <p className="text-secondary-ev small mb-0">
                  Manage your upcoming event passes, review booking history, and explore saved events.
                </p>
              </div>
              <div className="col-md-4 text-md-end">
                <button type="button" className="btn-ev-accent" onClick={() => setActiveTab('discover')}>
                  Discover Events
                </button>
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3 ev-customer-metrics">
            <div className="col-sm-6 col-xl-3">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Total Bookings</div>
                  <div className="ev-kpi-value">{bookings.length}</div>
                  <div className="ev-kpi-sub">All reservations</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-ticket-perforated" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Upcoming Events</div>
                  <div className="ev-kpi-value">{upcomingBookings.length}</div>
                  <div className="ev-kpi-sub">Ready for check-in</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-calendar2-event" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Past Events</div>
                  <div className="ev-kpi-value">{pastBookings.length}</div>
                  <div className="ev-kpi-sub">Attended history</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-clock-history" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Saved Events</div>
                  <div className="ev-kpi-value">{savedIds.length}</div>
                  <div className="ev-kpi-sub">Wishlist items</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-heart" /></div>
              </div>
            </div>
          </div>

          <div className="row g-3 ev-customer-overview-panels">
            <div className="col-lg-8">
              <div className="ev-panel h-100">
                <div className="ev-panel-header">
                  <h3 className="h6 fw-bold mb-0">Upcoming Event Passes</h3>
                  <div className="d-flex align-items-center gap-2">
                    {upcomingBookings.length > 2 && (
                      <>
                        <button type="button" className="ev-carousel-arrow ev-pass-arrow" aria-label="Previous passes" onClick={() => upcomingPassesRef.current?.scrollBy({ left: -280, behavior: 'smooth' })}>
                          <i className="bi bi-arrow-left" />
                        </button>
                        <button type="button" className="ev-carousel-arrow ev-pass-arrow" aria-label="Next passes" onClick={() => upcomingPassesRef.current?.scrollBy({ left: 280, behavior: 'smooth' })}>
                          <i className="bi bi-arrow-right" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="btn btn-link btn-sm text-accent p-0 text-decoration-none fw-medium ms-1"
                      onClick={() => setActiveTab('upcoming')}
                    >
                      See all
                    </button>
                  </div>
                </div>
                <div className="ev-upcoming-pass-track" ref={upcomingPassesRef}>
                  {upcomingBookings.length > 0 ? (
                    upcomingBookings.slice(0, 4).map((b) => (
                      <div
                        key={b.booking_id}
                        className="ev-upcoming-pass-card p-3 rounded-3 border border-ev bg-offwhite d-flex flex-wrap justify-content-between align-items-center gap-2"
                      >
                        <div>
                          <div className="fw-semibold small text-dark">{b.event_title}</div>
                          <div className="text-secondary-ev" style={{ fontSize: '0.8rem' }}>
                            <i className="bi bi-calendar3 me-1" />
                            {formatDate(b.event_date)} • {b.ticket_type_name} ({b.quantity}×)
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn-ev-outline py-1 px-3 small"
                          onClick={() => setSelectedPass(b)}
                        >
                          <i className="bi bi-qr-code" />
                          <span>View Pass</span>
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="small text-secondary-ev mb-0">No upcoming bookings yet.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="ev-panel ev-past-events-panel">
                <div className="ev-panel-header">
                  <h3 className="h6 fw-bold mb-0">Past Events Attended</h3>
                </div>
                <div className="d-flex flex-column gap-3">
                  {pastBookings.length > 0 ? (
                    pastBookings.slice(0, 4).map((b) => (
                      <div
                        key={b.booking_id}
                        className="p-3 rounded-3 border border-ev bg-offwhite d-flex justify-content-between align-items-center gap-2"
                      >
                        <div>
                          <div className="fw-semibold small text-dark">{b.event_title}</div>
                          <div className="text-secondary-ev" style={{ fontSize: '0.8rem' }}>
                            {formatDate(b.event_date)}
                          </div>
                        </div>
                        <span className="ev-status-pill neutral">Attended</span>
                      </div>
                    ))
                  ) : (
                    <p className="small text-secondary-ev mb-0">No past events recorded.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Discover & Book */}
      {activeTab === 'discover' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">Discover &amp; Book Events</h3>
              <p className="small text-secondary-ev mb-0">
                Explore live events, save favourites, and book tickets.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <input
                type="text"
                className="form-control form-control-sm"
                style={{ width: 200 }}
                placeholder="Search title or city..."
                value={discoverSearch}
                onChange={(e) => setDiscoverSearch(e.target.value)}
              />
              <select
                className="form-select form-select-sm"
                style={{ width: 170 }}
                value={discoverCategory}
                onChange={(e) => setDiscoverCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.category_id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="row g-4">
            {discoverEvents.length > 0 ? (
              discoverEvents.map((ev) => (
                <EventCard key={ev.event_id} event={ev} navigate={navigate} colClass="col-md-6 col-xl-4" />
              ))
            ) : (
              <div className="col-12 text-center py-4 text-secondary-ev">No matching events found.</div>
            )}
          </div>
        </div>
      )}

      {/* Upcoming & Past */}
      {activeTab === 'upcoming' && (
        <>
          <div className="ev-panel mb-4">
            <div className="ev-panel-header">
              <h3 className="h5 fw-bold mb-0">Upcoming Events</h3>
              <button type="button" className="btn-ev-outline py-1 px-3 small" onClick={() => setActiveTab('explore')}>
                Book More
              </button>
            </div>
            <div className="row g-3">
              {upcomingBookings.map((b) => (
                <div key={b.booking_id} className="col-md-6">
                  <div className="p-3 rounded-3 border border-ev bg-offwhite h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h4 className="h6 fw-bold mb-0">{b.event_title}</h4>
                        <span className="ev-status-pill success">{b.booking_reference}</span>
                      </div>
                      <p className="small text-secondary-ev mb-1">
                        <i className="bi bi-calendar-event me-1" />
                        {formatDate(b.event_date)}
                      </p>
                      <p className="small text-secondary-ev mb-3">
                        <i className="bi bi-geo-alt me-1" />
                        {b.venue}
                      </p>
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-2 border-top border-ev">
                      <span className="small fw-semibold">{b.ticket_type_name} × {b.quantity}</span>
                      <div className="d-flex gap-2">
                        <button type="button" className="btn-ev-primary py-1 px-3 small" onClick={() => setSelectedPass(b)}>
                          View Pass
                        </button>
                        <button
                          type="button"
                          className="btn-ev-outline py-1 px-3 small"
                          onClick={() => navigate(`/event/${b.event_id}`)}
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ev-panel">
            <div className="ev-panel-header">
              <h3 className="h5 fw-bold mb-0">Past Events</h3>
            </div>
            <div className="row g-3">
              {pastBookings.map((b) => (
                <div key={b.booking_id} className="col-md-6">
                  <div className="p-3 rounded-3 border border-ev bg-offwhite">
                    <div className="fw-bold">{b.event_title}</div>
                    <div className="small text-secondary-ev">{formatDate(b.event_date)} • {b.venue}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Booking History */}
      {activeTab === 'bookings' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">Booking History</h3>
              <p className="small text-secondary-ev mb-0">View your digital passes or manage reservations.</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table ev-table mb-0">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Event</th>
                  <th>Ticket Type</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.booking_id}>
                    <td className="fw-bold text-accent">{b.booking_reference}</td>
                    <td>
                      <div className="fw-semibold">{b.event_title}</div>
                      <div className="small text-secondary-ev">{formatDate(b.event_date)}</div>
                    </td>
                    <td>{b.ticket_type_name}</td>
                    <td>{b.quantity}</td>
                    <td className="fw-semibold">{formatCurrency(b.final_amount)}</td>
                    <td>
                      <span className={`ev-status-pill ${b.status === 'confirmed' ? 'success' : 'danger'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button type="button" className="btn-ev-outline py-1 px-3 small" onClick={() => setSelectedPass(b)}>
                          Pass
                        </button>
                        {b.status !== 'cancelled' && (
                          <button
                            type="button"
                            className="btn-ev-outline py-1 px-3 small text-danger"
                            onClick={() => {
                              toggleBookingStatus(b.booking_id, 'cancelled');
                              showToast('Booking marked as cancelled.', 'info');
                            }}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Saved Events */}
      {activeTab === 'saved' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">Saved Events</h3>
              <p className="small text-secondary-ev mb-0">Events you bookmarked while browsing.</p>
            </div>
            <button type="button" className="btn-ev-outline py-1 px-3 small" onClick={() => setActiveTab('explore')}>
              Explore More
            </button>
          </div>
          <div className="row g-4">
            {savedEvents.length > 0 ? (
              savedEvents.map((ev) => (
                <EventCard key={ev.event_id} event={ev} navigate={navigate} colClass="col-md-6 col-xl-4" />
              ))
            ) : (
              <div className="col-12 text-center py-4 text-secondary-ev">You have not saved any events yet.</div>
            )}
          </div>
        </div>
      )}

      {/* Profile */}
      {activeTab === 'profile' && (
        <div className="ev-panel" style={{ maxWidth: 720 }}>
          <h3 className="h5 fw-bold mb-1">Customer Profile</h3>
          <p className="small text-secondary-ev mb-4">Update your contact details.</p>
          <form onSubmit={handleSaveProfile}>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="custName" className="form-label small fw-semibold">Full Name</label>
                <input id="custName" type="text" className="form-control" value={profName} onChange={(e) => setProfName(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="custEmail" className="form-label small fw-semibold">Email</label>
                <input id="custEmail" type="email" className="form-control" value={profEmail} onChange={(e) => setProfEmail(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="custPhone" className="form-label small fw-semibold">Phone</label>
                <input id="custPhone" type="tel" className="form-control" value={profPhone} onChange={(e) => setProfPhone(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="custCity" className="form-label small fw-semibold">City</label>
                <input id="custCity" type="text" className="form-control" value={profCity} onChange={(e) => setProfCity(e.target.value)} />
              </div>
              <div className="col-12 pt-2">
                <button type="submit" className="btn-ev-primary">Save Changes</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Digital Pass Modal */}
      {selectedPass && (
        <div className="ev-modal-backdrop" onClick={() => setSelectedPass(null)}>
          <div className="ev-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="ev-eyebrow mb-0">Verified Digital Pass</span>
              <button type="button" className="btn-close" onClick={() => setSelectedPass(null)} aria-label="Close" />
            </div>
            <h4 className="fw-bold mb-1">{selectedPass.event_title}</h4>
            <p className="small text-secondary-ev mb-4">
              {formatDate(selectedPass.event_date)} • {selectedPass.venue}
            </p>
            <div className="p-4 rounded-4 bg-offwhite border border-ev text-center mb-4">
              <i className="bi bi-qr-code display-3 text-dark d-block mb-2" />
              <div className="fw-bold text-accent">{selectedPass.booking_reference}</div>
              <div className="small text-secondary-ev mt-1">
                {selectedPass.ticket_type_name} × {selectedPass.quantity}
              </div>
            </div>
            <div className="row g-2 small border-top border-ev pt-3 mb-4">
              <div className="col-6">
                <span className="text-secondary-ev d-block">Attendee</span>
                <strong>{selectedPass.customer_name}</strong>
              </div>
              <div className="col-6 text-end">
                <span className="text-secondary-ev d-block">Amount Paid</span>
                <strong>{formatCurrency(selectedPass.final_amount)}</strong>
              </div>
            </div>
            <button type="button" className="btn-ev-primary w-100" onClick={() => setSelectedPass(null)}>
              Close Pass
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
