import React, { useEffect, useState } from 'react';
import EventGrid from '../components/EventGrid';
import NotFoundPage from './NotFoundPage';
import { useEventora } from '../context/EventoraContext';
import { EVENTORA_COUPONS, EVENTORA_ORGANIZERS } from '../data/eventoraData';
import { eventoraApi } from '../services/eventoraApi';
import { formatCurrency, formatDate, formatTime, getInitials } from '../utils/formatters';

export default function EventDetailsPage({ eventId, navigate }) {
  const { events, savedIds, toggleSavedEvent, currentUser, addBooking, showToast, seedDataEnabled } = useEventora();

  const event = events.find((e) => Number(e.event_id ?? e.id) === Number(eventId));
  const ticketTypes = event?.ticket_types || [];

  const [selectedTicketId, setSelectedTicketId] = useState(ticketTypes[0]?.ticket_type_id);
  const [quantity, setQuantity] = useState(1);
  const [couponInput, setCouponInput] = useState('');
  const [activeCoupon, setActiveCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState({ text: '', isError: false });

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [lastBookingRef, setLastBookingRef] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  useEffect(() => {
    setSelectedTicketId(ticketTypes[0]?.ticket_type_id);
    setQuantity(1);
    setActiveCoupon(null);
    setCouponInput('');
    setCouponMessage({ text: '', isError: false });
  }, [event?.event_id]);

  if (!event) return <NotFoundPage navigate={navigate} />;

  if (!ticketTypes.length) {
    return (
      <main className="container py-5 ev-page-enter">
        <section className="ev-not-found-card" role="status">
          <span className="ev-eyebrow">Tickets unavailable</span>
          <h1 className="ev-section-title mt-3">Ticket options are not available yet.</h1>
          <p className="text-secondary-ev">Please check back later or browse other events.</p>
          <button type="button" className="btn-ev-primary px-4 py-2" onClick={() => navigate('/events')}>Browse events</button>
        </section>
      </main>
    );
  }

  const selectedTicket = ticketTypes.find((t) => Number(t.ticket_type_id) === Number(selectedTicketId)) || ticketTypes[0];
  const isSaved = savedIds.includes(Number(event.event_id));
  const organizer = event.organizer || (seedDataEnabled
    ? EVENTORA_ORGANIZERS.find((o) => Number(o.organizer_id) === Number(event.organizer_id)) || EVENTORA_ORGANIZERS[0]
    : null);

  const subtotal = Number(selectedTicket.price) * quantity;
  const discount = activeCoupon ? Math.round((subtotal * activeCoupon.discount_percent) / 100) : 0;
  const total = Math.max(0, subtotal - discount);

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setActiveCoupon(null);
      setCouponMessage({ text: '', isError: false });
      return;
    }
    let found;
    if (seedDataEnabled) {
      found = EVENTORA_COUPONS.find((coupon) => coupon.code === code && coupon.is_active);
    } else {
      try {
        found = await eventoraApi.validateCoupon(code, event.event_id);
      } catch (error) {
        setActiveCoupon(null);
        setCouponMessage({ text: error.message || 'Coupon could not be validated.', isError: true });
        return;
      }
    }
    found = found?.coupon || found?.data || found;
    if (found && found.valid !== false && found.is_valid !== false && Number.isFinite(Number(found.discount_percent))) {
      setActiveCoupon(found);
      setCouponMessage({ text: `Applied ${found.code} (${found.discount_percent}% off)`, isError: false });
      showToast(`Coupon ${found.code} applied.`, 'success');
    } else {
      setActiveCoupon(null);
      setCouponMessage({ text: seedDataEnabled ? 'Invalid coupon code. Try EVENTORA10 or STUDENT20.' : 'This coupon is invalid or unavailable.', isError: true });
    }
  };

  const openBookingModal = () => {
    setAttendeeName(currentUser?.full_name || '');
    setAttendeeEmail(currentUser?.email || '');
    setShowConfirmModal(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!attendeeName.trim() || !attendeeEmail.trim()) {
      showToast('Please enter attendee name and email.', 'error');
      return;
    }

    setBookingSubmitting(true);
    const bookingResult = await addBooking({
      user_id: currentUser?.user_id,
      customer_name: attendeeName.trim(),
      customer_email: attendeeEmail.trim(),
      event_id: event.event_id,
      event_title: event.title,
      event_date: event.start_datetime,
      venue: `${event.venue}, ${event.city}`,
      ticket_type_name: selectedTicket.name,
      quantity,
      unit_price: Number(selectedTicket.price),
      discount_amount: discount,
      final_amount: total,
      status: 'confirmed',
      payment_method: total === 0 ? 'Free Pass' : paymentMethod,
      checked_in: false,
      booked_at: new Date().toISOString()
    });
    setBookingSubmitting(false);
    if (!bookingResult) return;
    const reference = bookingResult.booking_reference || bookingResult.booking?.booking_reference || `EVT-${bookingResult.booking_id || bookingResult.id || Date.now()}`;
    setLastBookingRef(reference);
    setShowConfirmModal(false);
    setShowSuccessModal(true);
  };

  const related = events
    .filter((e) => Number(e.event_id) !== Number(event.event_id))
    .sort((a, b) => (a.category === event.category ? -1 : 1))
    .slice(0, 3);

  return (
    <main className="py-5 ev-page-enter">
      <div className="container">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb small mb-0">
            <li className="breadcrumb-item">
              <a
                href="#/events"
                className="text-secondary-ev"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/events');
                }}
              >
                Explore Events
              </a>
            </li>
            <li className="breadcrumb-item">
              <a
                href={`#/events?category=${encodeURIComponent(event.category)}`}
                className="text-secondary-ev"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/events?category=${encodeURIComponent(event.category)}`);
                }}
              >
                {event.category}
              </a>
            </li>
            <li className="breadcrumb-item active text-dark fw-medium" aria-current="page">
              {event.title}
            </li>
          </ol>
        </nav>

        <div className="ev-details-cover mb-5">
          <img src={event.image_url} alt={event.title} />
        </div>

        <div className="row g-5">
          {/* Left column: Event details */}
          <div className="col-lg-7">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="ev-eyebrow mb-0">{event.category}</span>
              <span className="badge rounded-pill bg-offwhite text-dark border border-ev px-3 py-2 fw-medium">
                {event.city}
              </span>
            </div>

            <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
              <h1 className="ev-section-title mb-0">{event.title}</h1>
              <button
                type="button"
                className={`btn-ev-outline py-2 px-3 flex-shrink-0 ${isSaved ? 'text-danger border-danger' : ''}`}
                onClick={() => toggleSavedEvent(event.event_id)}
              >
                <i className={`bi ${isSaved ? 'bi-heart-fill' : 'bi-heart'}`} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <div className="row g-3 p-4 rounded-4 bg-offwhite border border-ev mb-5">
              <div className="col-sm-6">
                <div className="small text-secondary-ev mb-1">Date &amp; Time</div>
                <div className="fw-semibold text-dark">
                  <i className="bi bi-calendar3 text-accent me-2" />
                  {formatDate(event.start_datetime)}
                </div>
                <div className="small text-secondary-ev ps-4">
                  {formatTime(event.start_datetime)} – {formatTime(event.end_datetime)}
                </div>
              </div>
              <div className="col-sm-6">
                <div className="small text-secondary-ev mb-1">Venue &amp; Location</div>
                <div className="fw-semibold text-dark">
                  <i className="bi bi-geo-alt text-accent me-2" />
                  {event.venue}
                </div>
                <div className="small text-secondary-ev ps-4">{event.city}, India</div>
              </div>
            </div>

            <section className="mb-5">
              <h2 className="h4 fw-bold mb-3">About this event</h2>
              <p className="text-secondary-ev mb-4" style={{ lineHeight: 1.75 }}>
                {event.description}
              </p>

              {event.highlights?.length > 0 && (
                <div>
                  <h3 className="h6 fw-bold mb-3">What to expect</h3>
                  <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                    {event.highlights.map((h, i) => (
                      <li key={i} className="d-flex align-items-start gap-2 text-dark small">
                        <i className="bi bi-check-circle-fill text-accent mt-1" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {organizer && <section className="p-4 rounded-4 border border-ev bg-white">
              <div className="small text-secondary-ev fw-semibold text-uppercase mb-3">Organizer</div>
              <div className="d-flex align-items-center gap-3">
                <div
                  className="ev-user-avatar"
                  style={{ width: 48, height: 48, fontSize: '1rem' }}
                >
                  {getInitials(organizer.organization_name)}
                </div>
                <div>
                  <div className="fw-bold text-dark d-flex align-items-center gap-2">
                    <span>{organizer.organization_name}</span>
                    {organizer.verified && (
                      <i className="bi bi-patch-check-fill text-accent" title="Verified Organizer" />
                    )}
                  </div>
                  <div className="small text-secondary-ev">{organizer.bio}</div>
                  <div className="small text-secondary-ev mt-1">{organizer.email}</div>
                </div>
              </div>
            </section>}
          </div>

          {/* Right column: Ticket booking */}
          <div className="col-lg-5">
            <div className="ev-booking-card">
              <h2 className="h5 fw-bold mb-1">Select Tickets</h2>
              <p className="small text-secondary-ev mb-4">
                Choose your pass tier and reserve seats instantly.
              </p>

              <div className="mb-4">
                {ticketTypes.map((tier) => {
                  const isSelected = Number(tier.ticket_type_id) === Number(selectedTicket.ticket_type_id);
                  return (
                    <div
                      key={tier.ticket_type_id}
                      className={`ev-ticket-option ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedTicketId(tier.ticket_type_id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setSelectedTicketId(tier.ticket_type_id);
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                          <div className="fw-semibold text-dark">{tier.name}</div>
                          <div className="small text-secondary-ev">{tier.description}</div>
                          <div className="small text-accent mt-1">
                            {tier.available_quantity} remaining
                          </div>
                        </div>
                        <div className="fw-bold text-dark">{formatCurrency(tier.price)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="d-flex justify-content-between align-items-center mb-3">
                <label className="small fw-semibold text-dark">Quantity</label>
                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className="btn-ev-outline py-1 px-3"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="fw-bold px-2">{quantity}</span>
                  <button
                    type="button"
                    className="btn-ev-outline py-1 px-3"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <label className="small fw-semibold text-dark mb-1">Promo Code (Optional)</label>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="EVENTORA10 or STUDENT20"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button type="button" className="btn-ev-outline rounded-end px-3" onClick={handleApplyCoupon}>
                    Apply
                  </button>
                </div>
                {couponMessage.text && (
                  <div className={`small mt-1 ${couponMessage.isError ? 'text-danger' : 'text-success'}`}>
                    {couponMessage.text}
                  </div>
                )}
              </div>

              <div className="border-top border-ev pt-3 mb-4">
                <div className="d-flex justify-content-between small text-secondary-ev mb-1">
                  <span>Subtotal ({quantity} × {selectedTicket.name})</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="d-flex justify-content-between small text-success mb-1">
                    <span>Discount ({activeCoupon.code})</span>
                    <span>−{formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between fw-bold fs-5 text-dark mt-2">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <button type="button" className="btn-ev-accent w-100 py-3" onClick={openBookingModal}>
                <span>Book Now</span>
                <i className="bi bi-arrow-right" />
              </button>
              <div className="text-center small text-secondary-ev mt-2">
                Instant digital pass • Demo booking mode
              </div>
            </div>
          </div>
        </div>

        {/* Related Events */}
        <section className="mt-5 pt-5 border-top border-ev">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="h4 fw-bold mb-0">Related events you might like</h2>
            <button type="button" className="btn-ev-outline py-2 px-3 small" onClick={() => navigate('/events')}>
              Browse all
            </button>
          </div>
          <EventGrid events={related} navigate={navigate} />
        </section>
      </div>

      {/* Confirm Booking Modal */}
      {showConfirmModal && (
        <div className="ev-modal-backdrop" onClick={() => setShowConfirmModal(false)}>
          <div className="ev-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Confirm Your Booking</h5>
              <button type="button" className="btn-close" onClick={() => setShowConfirmModal(false)} aria-label="Close" />
            </div>
            <p className="small text-secondary-ev mb-3">
              {event.title} • {quantity} × {selectedTicket.name} ({formatCurrency(total)})
            </p>
            <form onSubmit={handleConfirmBooking}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Attendee Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email for Digital Pass</label>
                <input
                  type="email"
                  className="form-control"
                  value={attendeeEmail}
                  onChange={(e) => setAttendeeEmail(e.target.value)}
                  required
                />
              </div>
              {total > 0 && (
                <div className="mb-4">
                  <label className="form-label small fw-semibold">Payment Method (Demo)</label>
                  <select
                    className="form-select"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Credit / Debit Card</option>
                    <option value="NetBanking">NetBanking</option>
                  </select>
                </div>
              )}
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn-ev-outline py-2 px-3" onClick={() => setShowConfirmModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-ev-accent py-2 px-4" disabled={bookingSubmitting}>
                  {bookingSubmitting ? 'Saving…' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Success Modal */}
      {showSuccessModal && (
        <div className="ev-modal-backdrop" onClick={() => setShowSuccessModal(false)}>
          <div className="ev-modal-card text-center" onClick={(e) => e.stopPropagation()}>
            <div
              className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle"
              style={{ width: 56, height: 56, background: 'var(--ev-success-soft)', color: 'var(--ev-success)' }}
            >
              <i className="bi bi-check-lg fs-3" />
            </div>
            <h5 className="fw-bold mb-1">Booking Confirmed!</h5>
            <p className="small text-secondary-ev mb-3">
              Your digital pass for <strong>{event.title}</strong> is ready.
            </p>
            <div className="p-3 rounded-3 bg-offwhite border border-ev text-start small mb-4">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-secondary-ev">Reference</span>
                <strong className="text-dark">{lastBookingRef}</strong>
              </div>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-secondary-ev">Pass Tier</span>
                <span>{selectedTicket.name} × {quantity}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-secondary-ev">Amount Paid</span>
                <strong>{formatCurrency(total)}</strong>
              </div>
            </div>
            <div className="d-flex justify-content-center gap-2">
              <button
                type="button"
                className="btn-ev-outline py-2 px-3"
                onClick={() => setShowSuccessModal(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-ev-primary py-2 px-4"
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate('/customer-dashboard');
                }}
              >
                View My Tickets
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
