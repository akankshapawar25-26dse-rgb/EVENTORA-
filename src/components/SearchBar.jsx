import React from 'react';

export default function SearchBar({
  search,
  onSearchChange,
  location,
  onLocationChange,
  cities = [],
  onSubmit
}) {
  return (
    <form
      className="ev-search-bar-box"
      onSubmit={(e) => {
        e.preventDefault();
        if (onSubmit) onSubmit();
      }}
    >
      <div className="row g-2 align-items-center">
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text bg-transparent border-0 text-secondary-ev">
              <i className="bi bi-search" />
            </span>
            <input
              type="text"
              className="form-control border-0 shadow-none"
              placeholder="Search events by title, venue, or topic..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search events"
            />
          </div>
        </div>
        <div className="col-md-4">
          <select
            className="form-select border-0 shadow-none bg-offwhite"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            aria-label="Filter by city"
          >
            <option value="">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="col-md-2 d-grid">
          <button type="submit" className="btn-ev-primary py-2">
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
