import React from 'react';
import EventCard from './EventCard';

export default function EventGrid({
  events,
  navigate,
  colClass = 'col-md-6 col-lg-4',
  isPreview = false,
  connected = false,
  emptyTitle = 'No matching events found',
  emptyText = 'Try adjusting your search or filter criteria.',
  onReset
}) {
  const carouselRef = React.useRef(null);

  if (!events || events.length === 0) {
    return (
      <div className="bg-offwhite border border-ev rounded-4 p-5 text-center">
        <i className="bi bi-calendar-x fs-1 text-secondary-ev d-block mb-3" />
        <h3 className="h5 fw-semibold mb-2">{emptyTitle}</h3>
        <p className="text-secondary-ev small mb-3">{emptyText}</p>
        {onReset && (
          <button type="button" className="btn-ev-outline py-2 px-4" onClick={onReset}>
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  if (connected) {
    return (
      <div className="ev-connected-carousel">
        <div className="ev-connected-viewport" ref={carouselRef}>
          <div className="ev-connected-track">
            {events.map((event) => (
              <div className="ev-connected-slide" key={event.event_id}>
                <EventCard event={event} navigate={navigate} colClass="" isPreview={isPreview} />
              </div>
            ))}
          </div>
        </div>
        {events.length > 1 && (
          <div className="ev-event-carousel-controls">
            <span>Browse featured events</span>
            <button type="button" className="ev-carousel-arrow" aria-label="Previous events" onClick={() => carouselRef.current?.scrollBy({ left: -360, behavior: 'smooth' })}>
              <i className="bi bi-arrow-left" />
            </button>
            <button type="button" className="ev-carousel-arrow" aria-label="Next events" onClick={() => carouselRef.current?.scrollBy({ left: 360, behavior: 'smooth' })}>
              <i className="bi bi-arrow-right" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`row g-4 ${connected ? 'ev-connected-grid' : ''}`}>
      {events.map((ev) => (
        <EventCard
          key={ev.event_id}
          event={ev}
          navigate={navigate}
          colClass={colClass}
          isPreview={isPreview}
        />
      ))}
    </div>
  );
}
