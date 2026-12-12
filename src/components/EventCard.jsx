import React from 'react';
import { useEventora } from '../context/EventoraContext';
import { formatCurrency, formatDate, formatTime, getLowestPrice } from '../utils/formatters';

export default function EventCard({
  event,
  navigate,
  colClass = 'col-md-6 col-lg-4',
  isPreview = false,
  decorative = false
}) {
  const { savedIds, toggleSavedEvent, currentUser, showToast } = useEventora();
  const isSaved = savedIds.includes(Number(event.event_id));
  const lowestPrice = getLowestPrice(event);
  const priceLabel = lowestPrice === 0 ? 'Free' : `From ${formatCurrency(lowestPrice)}`;

  const handleOpenDetails = (e) => {
    if (e) e.preventDefault();
    if (isPreview || !currentUser) {
      showToast('Sign in to view full event details and book tickets.', 'info');
      navigate(`/login?next=${encodeURIComponent(`/event/${event.event_id}`)}`);
      return;
    }
    navigate(`/event/${event.event_id}`);
  };

  const handleSave = (e) => {
    e.stopPropagation();
    if (isPreview || !currentUser) {
      showToast('Please sign in to save events.', 'info');
      navigate('/login');
      return;
    }
    toggleSavedEvent(event.event_id);
  };

  return (
    <div className={colClass}>
      <article className="ev-card">
        <div className="ev-card-media">
          <a href={`#/event/${event.event_id}`} aria-label={event.title} tabIndex={decorative ? -1 : undefined} onClick={handleOpenDetails}>
            <img src={event.image_url} alt={event.title} loading="lazy" />
          </a>
          <span className="ev-card-badge">{event.category}</span>
          <button
            type="button"
            className={`ev-card-save ${isSaved && currentUser ? 'saved' : ''}`}
            tabIndex={decorative ? -1 : undefined}
            onClick={handleSave}
            title={isSaved ? 'Remove from saved' : 'Save event'}
            aria-label="Save event"
          >
            <i className={`bi ${isSaved && currentUser ? 'bi-heart-fill' : 'bi-heart'}`} />
          </button>
        </div>

        <div className="ev-card-body">
          <div className="ev-card-date">
            <i className="bi bi-calendar3" />
            <span>
              {formatDate(event.start_datetime)} • {formatTime(event.start_datetime)}
            </span>
          </div>
          <h3 className="ev-card-title">
            <a href={`#/event/${event.event_id}`} tabIndex={decorative ? -1 : undefined} onClick={handleOpenDetails}>
              {event.title}
            </a>
          </h3>
          <div className="ev-card-meta">
            <i className="bi bi-geo-alt" />
            <span>
              {event.venue}, {event.city}
            </span>
          </div>
          <div className="ev-card-footer">
            <span className="ev-card-price">{priceLabel}</span>
            <button type="button" tabIndex={decorative ? -1 : undefined} className="btn-ev-outline py-1 px-3 small" onClick={handleOpenDetails}>
              {isPreview || !currentUser ? 'Sign in to View' : 'View Details'}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
