import React, { useMemo, useState } from 'react';
import { useEventora } from '../context/EventoraContext';

export default function NavbarSearch({ navigate }) {
  const { events } = useEventora();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const cities = useMemo(
    () => [...new Set(events.filter((event) => event.status !== 'draft' && event.status !== 'suspended').map((event) => event.city).filter(Boolean))].sort(),
    [events]
  );

  const submitSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (city) params.set('location', city);
    navigate(`/events${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <form className="ev-navbar-search" role="search" onSubmit={submitSearch}>
      <i className="bi bi-search" aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Find events"
        aria-label="Search events, topics, or venues"
      />
      <select value={city} onChange={(event) => setCity(event.target.value)} aria-label="Filter by city">
        <option value="">Any city</option>
        {cities.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      <button type="submit" aria-label="Search events"><i className="bi bi-arrow-right" /></button>
    </form>
  );
}
