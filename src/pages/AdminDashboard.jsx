import React, { useState } from 'react';
import DashboardShell from '../components/DashboardShell';
import { useEventora } from '../context/EventoraContext';
import { formatCurrency, formatDate } from '../utils/formatters';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview', icon: 'bi-shield-check' },
  { id: 'users', label: 'User Management', icon: 'bi-people' },
  { id: 'events', label: 'Event Management', icon: 'bi-calendar-range' },
  { id: 'bookings', label: 'Booking Management', icon: 'bi-receipt-cutoff' },
  { id: 'categories', label: 'Category Management', icon: 'bi-tags' },
  { id: 'activity', label: 'Reports & Activity', icon: 'bi-activity' }
];

export default function AdminDashboard({ navigate }) {
  const {
    events,
    bookings,
    users,
    activityLogs,
    categories,
    currentUser,
    toggleUserStatus,
    toggleEventStatus,
    deleteEvent,
    addCategory,
    logout
  } = useEventora();

  const [activeTab, setActiveTab] = useState('overview');
  const [roleFilter, setRoleFilter] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const activeUser =
    currentUser && currentUser.role === 'admin'
      ? currentUser
      : users.find((u) => u.role === 'admin') || users[2] || users[0];

  const customers = users.filter((u) => u.role === 'customer');
  const organizers = users.filter((u) => u.role === 'organizer');
  const totalRevenue = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + Number(b.final_amount || 0), 0);

  const filteredUsers = roleFilter ? users.filter((u) => u.role === roleFilter) : users;

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim() || !newCatDesc.trim()) return;
    addCategory(newCatName.trim(), newCatDesc.trim());
    setNewCatName('');
    setNewCatDesc('');
  };

  return (
    <DashboardShell
      portalLabel="Admin Control"
      tabs={ADMIN_TABS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      user={activeUser}
      onLogout={logout}
      navigate={navigate}
      topbarSubtitle="Platform governance, users, events & reports"
      extraLinks={[{ path: '/events', label: 'Explore Events', icon: 'bi-compass' }]}
      topbarAction={
        <span className="badge rounded-pill bg-offwhite text-dark border border-ev px-3 py-2 d-none d-md-inline-block fw-medium">
          Eventora_DB Ready
        </span>
      }
    >
      {/* Overview */}
      {activeTab === 'overview' && (
        <>
          <div className="row g-4 mb-4">
            <div className="col-sm-6 col-xl-4">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Total Users</div>
                  <div className="ev-kpi-value">{users.length}</div>
                  <div className="ev-kpi-sub">Registered accounts</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-people" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-4">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Total Customers</div>
                  <div className="ev-kpi-value">{customers.length}</div>
                  <div className="ev-kpi-sub">Ticket buyers</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-person-badge" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-4">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Total Organizers</div>
                  <div className="ev-kpi-value">{organizers.length}</div>
                  <div className="ev-kpi-sub">Event hosts</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-megaphone" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-4">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Total Events</div>
                  <div className="ev-kpi-value">{events.length}</div>
                  <div className="ev-kpi-sub">Across {categories.length} categories</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-calendar2-week" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-4">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Total Bookings</div>
                  <div className="ev-kpi-value">{bookings.length}</div>
                  <div className="ev-kpi-sub">Platform transactions</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-receipt" /></div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-4">
              <div className="ev-kpi-card">
                <div>
                  <div className="ev-kpi-label">Gross Revenue</div>
                  <div className="ev-kpi-value">{formatCurrency(totalRevenue)}</div>
                  <div className="ev-kpi-sub">Confirmed bookings</div>
                </div>
                <div className="ev-kpi-icon"><i className="bi bi-graph-up-arrow" /></div>
              </div>
            </div>
          </div>

          <div className="ev-panel">
            <div className="ev-panel-header">
              <h3 className="h6 fw-bold mb-0">Recent Platform Activity</h3>
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none text-accent fw-medium"
                onClick={() => setActiveTab('activity')}
              >
                View all
              </button>
            </div>
            <div className="d-flex flex-column gap-3">
              {activityLogs.map((log, i) => (
                <div key={i} className="p-3 rounded-3 border border-ev bg-offwhite">
                  <div className="d-flex justify-content-between small mb-1">
                    <strong className="text-dark">{log.actor}</strong>
                    <span className="text-secondary-ev">{log.time}</span>
                  </div>
                  <div className="small text-secondary-ev">{log.action}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* User Management */}
      {activeTab === 'users' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">User Management</h3>
              <p className="small text-secondary-ev mb-0">Manage Customers, Organizers, and Admins.</p>
            </div>
            <select
              className="form-select form-select-sm"
              style={{ width: 180 }}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="customer">Customers</option>
              <option value="organizer">Organizers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
          <div className="table-responsive">
            <table className="table ev-table mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.user_id}>
                    <td className="fw-semibold">{u.full_name}</td>
                    <td>{u.email}</td>
                    <td><span className="badge bg-offwhite text-dark border border-ev text-capitalize">{u.role}</span></td>
                    <td>{u.city || 'Mumbai'}</td>
                    <td>
                      <span className={`ev-status-pill ${u.is_active ? 'success' : 'danger'}`}>
                        {u.is_active ? 'active' : 'suspended'}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="btn-ev-outline py-1 px-3 small" onClick={() => toggleUserStatus(u.user_id)}>
                        {u.is_active ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Event Management */}
      {activeTab === 'events' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">Event Management</h3>
              <p className="small text-secondary-ev mb-0">Approve, pause, or remove platform events.</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table ev-table mb-0">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>City</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Manage</th>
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
                        View Details
                      </button>
                    </td>
                    <td>{ev.category}</td>
                    <td>{ev.city}</td>
                    <td>{formatDate(ev.start_datetime)}</td>
                    <td>
                      <span className={`ev-status-pill ${ev.status === 'published' ? 'success' : 'warning'}`}>
                        {ev.status}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button type="button" className="btn-ev-outline py-1 px-3 small" onClick={() => toggleEventStatus(ev.event_id)}>
                          {ev.status === 'published' ? 'Pause' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          className="btn-ev-outline py-1 px-2 small text-danger"
                          onClick={() => deleteEvent(ev.event_id)}
                          aria-label="Delete"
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

      {/* Booking Management */}
      {activeTab === 'bookings' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">Booking Management</h3>
              <p className="small text-secondary-ev mb-0">Monitor ticket bookings and transaction statuses across all events.</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table ev-table mb-0">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Event</th>
                  <th>Pass &amp; Qty</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.booking_id}>
                    <td className="fw-semibold text-accent">{b.booking_reference}</td>
                    <td>{b.customer_name}</td>
                    <td>{b.event_title}</td>
                    <td>{b.ticket_type_name} × {b.quantity}</td>
                    <td className="fw-semibold">{formatCurrency(b.final_amount)}</td>
                    <td>{b.payment_method}</td>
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
      )}

      {/* Category Management */}
      {activeTab === 'categories' && (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="ev-panel">
              <h3 className="h5 fw-bold mb-3">Event Categories</h3>
              <div className="table-responsive">
                <table className="table ev-table mb-0">
                  <thead>
                    <tr>
                      <th>Icon</th>
                      <th>Category Name</th>
                      <th>Slug</th>
                      <th>Events</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => {
                      const count = events.filter((e) => e.category.toLowerCase() === c.name.toLowerCase()).length;
                      return (
                        <tr key={c.category_id}>
                          <td><i className={`bi ${c.icon} text-accent fs-5`} /></td>
                          <td className="fw-semibold">{c.name}</td>
                          <td><code>{c.slug}</code></td>
                          <td>{count}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="ev-panel">
              <h3 className="h6 fw-bold mb-3">Add New Category</h3>
              <form onSubmit={handleAddCategory}>
                <div className="mb-3">
                  <label htmlFor="newCategoryName" className="form-label small fw-semibold">Category Name</label>
                  <input
                    id="newCategoryName"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Theatre & Film"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="newCategoryDesc" className="form-label small fw-semibold">Description</label>
                  <textarea
                    id="newCategoryDesc"
                    rows="3"
                    className="form-control"
                    placeholder="Short category summary..."
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-ev-primary w-100">Add Category</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Reports & Activity */}
      {activeTab === 'activity' && (
        <div className="ev-panel">
          <div className="ev-panel-header">
            <div>
              <h3 className="h5 fw-bold mb-1">Reports &amp; Activity Logs</h3>
              <p className="small text-secondary-ev mb-0">Summary of platform operations and recent events.</p>
            </div>
          </div>
          <div className="d-flex flex-column gap-3">
            {activityLogs.map((log, i) => (
              <div key={i} className="p-3 rounded-3 border border-ev bg-offwhite">
                <div className="d-flex justify-content-between small mb-1">
                  <strong className="text-dark">{log.actor}</strong>
                  <span className="text-secondary-ev">{log.time}</span>
                </div>
                <div className="small text-secondary-ev">{log.action}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
