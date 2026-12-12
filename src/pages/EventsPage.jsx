import React, { useEffect, useMemo, useState } from 'react';
import EventGrid from '../components/EventGrid';
import FilterSection from '../components/FilterSection';
import SearchBar from '../components/SearchBar';
import { useEventora } from '../context/EventoraContext';
import { getLowestPrice } from '../utils/formatters';

export default function EventsPage({ queryString, navigate, embedded = false }) {
  const { events, categories, currentUser } = useEventora();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [priceFilter, setPriceFilter] = useState('');
  const [sortBy, setSortBy] = useState('upcoming');

  useEffect(() => {
    const params = new URLSearchParams(queryString || '');
    setSearch(params.get('q') || '');
    setCategory(params.get('category') || '');
    setLocation(params.get('location') || '');
    setSortBy(params.get('sort') || 'upcoming');
  }, [queryString]);

  const publishedEvents = useMemo(
    () => events.filter((ev) => ev.status !== 'draft' && ev.status !== 'suspended'),
    [events]
  );

  const cities = useMemo(
    () => [...new Set(publishedEvents.map((e) => e.city).filter(Boolean))].sort(),
    [publishedEvents]
  );

  const filteredEvents = useMemo(() => {
    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const q = search.trim().toLowerCase();

    const matched = publishedEvents.filter((ev) => {
      if (q) {
        const hay = `${ev.title} ${ev.venue} ${ev.city} ${ev.category} ${ev.short_description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category && ev.category.toLowerCase() !== category.toLowerCase()) return false;
      if (location && ev.city.toLowerCase() !== location.toLowerCase()) return false;

      if (dateFilter) {
        const evDate = new Date(ev.start_datetime);
        if (dateFilter === 'this_week' && (evDate < now || evDate > sevenDaysLater)) return false;
        if (dateFilter === 'this_month' && (evDate.getFullYear() !== 2026 || evDate.getMonth() !== 11)) return false;
        if (dateFilter === 'later' && evDate < new Date('2027-01-01T00:00:00')) return false;
      }

      if (priceFilter) {
        const lowest = getLowestPrice(ev);
        if (priceFilter === 'free' && lowest !== 0) return false;
        if (priceFilter === 'under_1000' && (lowest === 0 || lowest >= 1000)) return false;
        if (priceFilter === '1000_3000' && (lowest < 1000 || lowest > 3000)) return false;
        if (priceFilter === 'above_3000' && lowest <= 3000) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'popularity') return (b.popularity_score || 0) - (a.popularity_score || 0);
      if (sortBy === 'price_asc') return getLowestPrice(a) - getLowestPrice(b);
      if (sortBy === 'price_desc') return getLowestPrice(b) - getLowestPrice(a);
      return new Date(a.start_datetime) - new Date(b.start_datetime);
    });
  }, [publishedEvents, search, category, location, dateFilter, priceFilter, sortBy]);

  const popularEvents = useMemo(
    () =>
      [...publishedEvents]
        .sort((a, b) => (b.popularity_score || 0) - (a.popularity_score || 0))
        .slice(0, 3),
    [publishedEvents]
  );

  const resetAll = () => {
    setSearch('');
    setCategory('');
    setLocation('');
    setDateFilter('');
    setPriceFilter('');
    setSortBy('upcoming');
  };

  const hasActiveFilters = Boolean(search || category || location || dateFilter || priceFilter);

  return (
    <div className={`ev-page-enter ${embedded ? 'ev-dashboard-events' : ''}`}>
      <section className="ev-discovery-header">
        <div className="container">
          <div className="row align-items-end g-3 mb-4">
            <div className="col-lg-8">
              <span className="ev-eyebrow">Event Discovery</span>
              <h1 className="ev-section-title mb-2">Explore upcoming events</h1>
              <p className="text-secondary-ev mb-0">
                Browse curated conferences, concerts, workshops, comedy nights, and sports across India.
              </p>
            </div>
            {currentUser?.role === 'organizer' && (
              <div className="col-lg-4 text-lg-end">
                <button
                  type="button"
                  className="btn-ev-accent"
                  onClick={() => navigate('/organizer-dashboard')}
                >
                  <i className="bi bi-plus-lg" />
                  <span>Create Event</span>
                </button>
              </div>
            )}
          </div>

          <SearchBar
            search={search}
            onSearchChange={setSearch}
            location={location}
            onLocationChange={setLocation}
            cities={cities}
          />

          <div className="d-flex flex-wrap gap-2 mt-3">
            <button
              type="button"
              className={`ev-chip ${category === '' ? 'active' : ''}`}
              onClick={() => setCategory('')}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.category_id}
                type="button"
                className={`ev-chip ${category.toLowerCase() === cat.name.toLowerCase() ? 'active' : ''}`}
                onClick={() => setCategory(category === cat.name ? '' : cat.name)}
              >
                <i className={`bi ${cat.icon}`} />
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className={embedded ? 'py-4' : 'py-5'}>
        <div className="container">
          <div className="row g-4">
            <aside className="col-lg-3">
              <FilterSection
                categories={categories}
                category={category}
                onCategoryChange={setCategory}
                cities={cities}
                location={location}
                onLocationChange={setLocation}
                dateFilter={dateFilter}
                onDateFilterChange={setDateFilter}
                priceFilter={priceFilter}
                onPriceFilterChange={setPriceFilter}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                onReset={resetAll}
              />
            </aside>

            <div className="col-lg-9">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
                <div className="small text-secondary-ev">
                  Showing <strong className="text-dark">{filteredEvents.length}</strong>{' '}
                  {filteredEvents.length === 1 ? 'event' : 'events'}
                  {category ? ` in ${category}` : ''}
                  {location ? ` • ${location}` : ''}
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm text-decoration-none text-accent p-0"
                    onClick={resetAll}
                  >
                    Clear filters
                  </button>
                )}
              </div>

              <EventGrid
                events={filteredEvents}
                navigate={navigate}
                colClass="col-md-6"
                onReset={resetAll}
              />

              {!hasActiveFilters && (
                <section className="mt-5 pt-5 border-top border-ev">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                      <h2 className="h4 fw-bold mb-1">Popular right now</h2>
                      <p className="small text-secondary-ev mb-0">
                        Top-rated events with the highest attendee interest.
                      </p>
                    </div>
                  </div>
                  <EventGrid events={popularEvents} navigate={navigate} />
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
