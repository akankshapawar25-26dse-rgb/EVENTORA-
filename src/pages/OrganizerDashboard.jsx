import React, { useState } from 'react';
import DashboardShell from '../components/DashboardShell';
import { useEventora } from '../context/EventoraContext';
import { formatCurrency, formatDate, getLowestPrice } from '../utils/formatters';

const ORGANIZER_TABS = [
  { id: 'overview', label: 'Overview', icon: 'bi-speedometer2' },
  { id: 'events', label: 'My Events', icon: 'bi-calendar3-week' },
  { id: 'create', label: 'Create Event', icon: 'bi-plus-square' },
  { id: 'bookings', label: 'Bookings', icon: 'bi-ticket-detailed' },
  { id: 'attendees', label: 'Attendee List', icon: 'bi-people' },
  { id: 'profile', label: 'Profile Settings', icon: 'bi-gear' }
];

const BANNER_PRESETS = [
  { label: 'Tech Conference Stage', url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Live Music Concert', url: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Startup & Business Networking', url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Hands-on Workshop', url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Stand-up Comedy Club', url: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1200&q=80' }
];

export default function OrganizerDashboard({ navigate }) {
  const {
    events,
    bookings,
    users,
    categories,
    currentUser,
    addEvent,
    toggleEventStatus,
    deleteEvent,
    toggleBookingStatus,
    toggleCheckIn,
    updateCurrentUserProfile,
    logout,
    showToast
  } = useEventora();

  const [activeTab, setActiveTab] = useState('overview');

  const activeUser =
    currentUser && currentUser.role === 'organizer'
      ? currentUser
      : users.find((u) => u.role === 'organizer') || users[1];

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [dateTime, setDateTime] = useState('');
  const [banner, setBanner] = useState(BANNER_PRESETS[0].url);
  const [ticketType, setTicketType] = useState('Standard Pass');
  const [ticketPrice, setTicketPrice] = useState('');
  const [ticketQty, setTicketQty] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const [profName, setProfName] = useState(activeUser.full_name || '');
  const [profCompany, setProfCompany] = useState(activeUser.organization_name || 'NexaEvents India');
  const [profEmail, setProfEmail] = useState(activeUser.email || '');
  const [profPhone, setProfPhone] = useState(activeUser.phone || '');

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalTickets = confirmedBookings.reduce((sum, b) => sum + Number(b.quantity || 1), 0);
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + Number(b.final_amount || 0), 0);

  const handleCreateEvent = (e) => {
    e.preventDefault();
    const errs = {};
    if (title.trim().length < 4) errs.title = 'Enter an event title (at least 4 characters).';
    if (!category) errs.category = 'Choose a category.';
    if (description.trim().length < 20) errs.description = 'Description must be at least 20 characters.';
    if (!venue.trim()) errs.venue = 'Venue name is required.';
    if (!dateTime) errs.dateTime = 'Select an event date and time.';
    if (!ticketType.trim()) errs.ticketType = 'Enter a ticket tier name.';
    if (ticketPrice === '' || Number(ticketPrice) < 0) errs.ticketPrice = 'Enter a valid price (0 or higher).';
    if (!ticketQty || Number(ticketQty) < 1) errs.ticketQty = 'Quantity must be at least 1.';

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) {
      showToast('Please complete all required event fields.', 'error');
      return;
    }

    const endDate = new Date(new Date(dateTime).getTime() + 4 * 60 * 60 * 1000).toISOString().slice(0, 19);
    addEvent({
      event_id: Date.now(),
      organizer_id: 1,
      category,
      venue: venue.trim(),
      city,
      title: title.trim(),
      image_url: banner,
      start_datetime: dateTime,
      end_datetime: endDate,
      status: 'published',
      is_featured: true,
      is_trending: true,
      popularity_score: 90,
      short_description: description.trim().slice(0, 120),
      description: description.trim(),
      highlights: [
        'Curated live session hosted via Eventora Organizer Studio',
        'Instant digital pass generation on checkout',
        'Verified venue and attendee check-in support'
      ],
      ticket_types: [
        {
          ticket_type_id: Date.now() + 1,
          name: ticketType.trim(),
          price: Number(ticketPrice),
          total_quantity: Number(ticketQty),
          available_quantity: Number(ticketQty),
          description: 'Standard event admission'
        }
      ]
    });

    setTitle('');
    setCategory('');
    setDescription('');
    setVenue('');
    setDateTime('');
    setTicketType('Standard Pass');
    setTicketPrice('');
    setTicketQty('');
    setFormErrors({});
    setActiveTab('events');
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateCurrentUserProfile({
      full_name: profName.trim(),
      organization_name: profCompany.trim(),
      email: profEmail.trim(),
      phone: profPhone.trim()
    });
  };

  return (
    <DashboardShell
      portalLabel="Organizer Studio"
      tabs={ORGANIZER_TABS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      user={{ ...activeUser, full_name: profName || activeUser.full_name }}
      onLogout={logout}
      navigate={navigate}
      topbarSubtitle={profCompany}
      extraLinks={[{ path: '/events', label: 'Explore Events', icon: 'bi-compass' }]}
      topbarAction={
        <button type="button" className="btn-ev-accent py-2 px-3 small" onClick={() => setActiveTab('create')}>
          <i className="bi bi-plus-lg" />
          <span>New Event</span>
        </button>
      }
    >
      {/* Overview */}
      {activeTab === 'overview' && (
        <>
          <div className="row g-4 mb-4">
            <div className="col-sm-6 col-xl-3">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Total Events</div>
                  <div className="ev-kpi-value">{events.length}</div>
                  <div className="ev-kpi-sub">Published &amp; draft listings</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-calendar2-event" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Tickets Sold</div>
                  <div className="ev-kpi-value">{totalTickets}</div>
                  <div className="ev-kpi-sub">Confirmed passes</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-ticket-perforated" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Total Revenue</div>
                  <div className="ev-kpi-value">{formatCurrency(totalRevenue)}</div>
                  <div className="ev-kpi-sub">Net ticket sales</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-currency-rupee" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Active Bookings</div>
                  <div className="ev-kpi-value">{confirmedBookings.length}</div>
                  <div className="ev-kpi-sub">Verified orders</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-check2-circle" /></div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-7">
              <div className="ev-panel h-100">
                <div className="ev-panel-header">
                  <h3 className="h6 fw-bold mb-0">Recent Bookings</h3>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-accent text-decoration-none fw-medium"
                    onClick={() => setActiveTab('bookings')}
                  >
                    View all
                  </button>
                </div>
                <div className="table-responsive">
                  <table className="table ev-table">
                    <thead>
                      <tr>
                        <th>Ref</th>
                        <th>Customer</th>
                        <th>Event</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.slice(0, 5).map((b) => (
                        <tr key={b.booking_id}>
                          <td className="fw-semibold text-accent">{b.booking_reference}</td>
                          <td>{b.customer_name}</td>
                          <td>{b.event_title}</td>
                          <td className="fw-semibold">{formatCurrency(b.final_amount)}</td>
                          <td>
                            <span className={`ev-status-pill ${b.status === 'confirmed' ? 'success' : 'danger'}`}>
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="ev-panel h-100">
                <div className="ev-panel-header">
                  <h3 className="h6 fw-bold mb-0">Top Events by Popularity</h3>
                </div>
                <div className="d-flex flex-column gap-3">
                  {events.slice(0, 4).map((ev) => (
                    <div key={ev.event_id}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-medium text-dark">{ev.title}</span>
                        <span className="text-secondary-ev">{ev.popularity_score || 80}%</span>
                      </div>
                      <div className="ev-bar-track">
                        <div className="ev-bar-fill" style={{ width: `${ev.popularity_score || 80}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* My Events */}
      {activeTab === 'events' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">Manage Events</h3>
              <p className="small text-secondary-ev mb-0">Publish, pause, or remove your event listings.</p>
            </div>
            <button type="button" className="btn-ev-accent py-2 px-3 small" onClick={() => setActiveTab('create')}>
              <i className="bi bi-plus-lg" />
              <span>Create Event</span>
            </button>
          </div>
          <div className="table-responsive">
            <table className="table ev-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>City</th>
                  <th>Date</th>
                  <th>Starting Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.event_id}>
                    <td>
                      <div className="fw-semibold">{ev.title}</div>
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-accent text-decoration-none"
                        onClick={() => navigate(`/event/${ev.event_id}`)}
                      >
                        View page
                      </button>
                    </td>
                    <td>{ev.category}</td>
                    <td>{ev.city}</td>
                    <td>{formatDate(ev.start_datetime)}</td>
                    <td>{formatCurrency(getLowestPrice(ev))}</td>
                    <td>
                      <span className={`ev-status-pill ${ev.status === 'published' ? 'success' : 'warning'}`}>
                        {ev.status}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn-ev-outline py-1 px-3 small"
                          onClick={() => toggleEventStatus(ev.event_id)}
                        >
                          {ev.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          className="btn-ev-outline py-1 px-2 small text-danger"
                          onClick={() => deleteEvent(ev.event_id)}
                          aria-label="Delete event"
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Event */}
      {activeTab === 'create' && (
        <div className="ev-panel" style={{ maxWidth: 820 }}>
          <h3 className="h5 fw-bold mb-1">Create New Event</h3>
          <p className="small text-secondary-ev mb-4">
            Fill in the details below to publish a new event to Eventora.
          </p>
          <form onSubmit={handleCreateEvent} noValidate>
            <div className="row g-3">
              <div className="col-md-8">
                <label className="form-label small fw-semibold">Event Title</label>
                <input
                  type="text"
                  className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
                  placeholder="e.g. React India Developer Meetup"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                {formErrors.title && <div className="invalid-feedback">{formErrors.title}</div>}
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Category</label>
                <select
                  className={`form-select ${formErrors.category ? 'is-invalid' : ''}`}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.category_id} value={c.name}>{c.name}</option>
                  ))}
                </select>
                {formErrors.category && <div className="invalid-feedback">{formErrors.category}</div>}
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Description</label>
                <textarea
                  rows="3"
                  className={`form-control ${formErrors.description ? 'is-invalid' : ''}`}
                  placeholder="Describe the agenda, speakers, and what attendees will experience..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                {formErrors.description && <div className="invalid-feedback">{formErrors.description}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Venue</label>
                <input
                  type="text"
                  className={`form-control ${formErrors.venue ? 'is-invalid' : ''}`}
                  placeholder="e.g. Jio World Convention Centre"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                />
                {formErrors.venue && <div className="invalid-feedback">{formErrors.venue}</div>}
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">City</label>
                <select className="form-select" value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="New Delhi">New Delhi</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Pune">Pune</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Start Date &amp; Time</label>
                <input
                  type="datetime-local"
                  className={`form-control ${formErrors.dateTime ? 'is-invalid' : ''}`}
                  value={dateTime}
                  onChange={(e) => setDateTime(e.target.value)}
                />
                {formErrors.dateTime && <div className="invalid-feedback">{formErrors.dateTime}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Event Cover Image</label>
                <select className="form-select" value={banner} onChange={(e) => setBanner(e.target.value)}>
                  {BANNER_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Ticket Tier</label>
                <input
                  type="text"
                  className={`form-control ${formErrors.ticketType ? 'is-invalid' : ''}`}
                  value={ticketType}
                  onChange={(e) => setTicketType(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  className={`form-control ${formErrors.ticketPrice ? 'is-invalid' : ''}`}
                  placeholder="499"
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Capacity</label>
                <input
                  type="number"
                  min="1"
                  className={`form-control ${formErrors.ticketQty ? 'is-invalid' : ''}`}
                  placeholder="200"
                  value={ticketQty}
                  onChange={(e) => setTicketQty(e.target.value)}
                />
              </div>
              <div className="col-12 pt-2">
                <button type="submit" className="btn-ev-accent px-4">
                  Publish Event
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Bookings */}
      {activeTab === 'bookings' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">Ticket Bookings</h3>
              <p className="small text-secondary-ev mb-0">Track customer orders and manage booking statuses.</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table ev-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Attendee</th>
                  <th>Event</th>
                  <th>Pass</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.booking_id}>
                    <td className="fw-semibold text-accent">{b.booking_reference}</td>
                    <td>
                      <div className="fw-semibold">{b.customer_name}</div>
                      <div className="small text-secondary-ev">{b.customer_email}</div>
                    </td>
                    <td>{b.event_title}</td>
                    <td>{b.ticket_type_name} × {b.quantity}</td>
                    <td className="fw-semibold">{formatCurrency(b.final_amount)}</td>
                    <td>
                      <span className={`ev-status-pill ${b.status === 'confirmed' ? 'success' : 'danger'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-ev-outline py-1 px-3 small"
                        onClick={() =>
                          toggleBookingStatus(
                            b.booking_id,
                            b.status === 'confirmed' ? 'cancelled' : 'confirmed'
                          )
                        }
                      >
                        {b.status === 'confirmed' ? 'Cancel' : 'Restore'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Attendee List */}
      {activeTab === 'attendees' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">Attendee Check-In</h3>
              <p className="small text-secondary-ev mb-0">Mark attendees as checked in at the venue.</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table ev-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Attendee</th>
                  <th>Event</th>
                  <th>Tickets</th>
                  <th>Check-In Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {confirmedBookings.map((b) => (
                  <tr key={b.booking_id}>
                    <td className="fw-semibold text-accent">{b.booking_reference}</td>
                    <td>
                      <div className="fw-semibold">{b.customer_name}</div>
                      <div className="small text-secondary-ev">{b.customer_email}</div>
                    </td>
                    <td>{b.event_title}</td>
                    <td>{b.quantity}</td>
                    <td>
                      <span className={`ev-status-pill ${b.checked_in ? 'success' : 'neutral'}`}>
                        {b.checked_in ? 'Checked In' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-ev-outline py-1 px-3 small"
                        onClick={() => toggleCheckIn(b.booking_id)}
                      >
                        {b.checked_in ? 'Undo Check-In' : 'Check In'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Profile Settings */}
      {activeTab === 'profile' && (
        <div className="ev-panel" style={{ maxWidth: 720 }}>
          <h3 className="h5 fw-bold mb-1">Organizer Profile</h3>
          <p className="small text-secondary-ev mb-4">Update your organizer details.</p>
          <form onSubmit={handleSaveProfile}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Full Name</label>
                <input type="text" className="form-control" value={profName} onChange={(e) => setProfName(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Organization Name</label>
                <input type="text" className="form-control" value={profCompany} onChange={(e) => setProfCompany(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Email</label>
                <input type="email" className="form-control" value={profEmail} onChange={(e) => setProfEmail(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone</label>
                <input type="tel" className="form-control" value={profPhone} onChange={(e) => setProfPhone(e.target.value)} />
              </div>
              <div className="col-12 pt-2">
                <button type="submit" className="btn-ev-primary">Save Settings</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}
