import React from 'react';
import EventGrid from '../components/EventGrid';
import { useEventora } from '../context/EventoraContext';

export default function SavedEventsPage({ navigate }) {
  const { events, savedIds } = useEventora();
  const savedEvents = events.filter((ev) => savedIds.includes(Number(ev.event_id)));

  return (
    <main className="py-5 ev-page-enter">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <span className="ev-eyebrow">Wishlist</span>
            <h1 className="ev-section-title mb-1">Saved Events</h1>
            <p className="text-secondary-ev mb-0">
              Events you’ve bookmarked to revisit and book later.
            </p>
          </div>
          <button type="button" className="btn-ev-outline" onClick={() => navigate('/events')}>
            <i className="bi bi-compass" />
            <span>Explore More Events</span>
          </button>
        </div>

        <EventGrid
          events={savedEvents}
          navigate={navigate}
          emptyTitle="No saved events yet"
          emptyText="Tap the heart icon on any event card to save it here."
          onReset={() => navigate('/events')}
        />
      </div>
    </main>
  );
}
