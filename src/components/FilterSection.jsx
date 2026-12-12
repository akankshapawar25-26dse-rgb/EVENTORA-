import React from 'react';

export default function FilterSection({
  categories,
  category,
  onCategoryChange,
  cities,
  location,
  onLocationChange,
  dateFilter,
  onDateFilterChange,
  priceFilter,
  onPriceFilterChange,
  sortBy,
  onSortByChange,
  onReset
}) {
  return (
    <div className="ev-filter-panel">
      <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom border-ev">
        <h2 className="h6 fw-bold mb-0">
          <i className="bi bi-sliders me-2 text-accent" />Filters
        </h2>
        <button
          type="button"
          className="btn btn-link btn-sm text-decoration-none p-0 text-accent fw-medium"
          onClick={onReset}
        >
          Reset all
        </button>
      </div>

      <div className="mb-3">
        <label htmlFor="filterCategorySelect" className="form-label small fw-semibold text-secondary-ev">
          Category
        </label>
        <select
          id="filterCategorySelect"
          className="form-select"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.category_id} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label htmlFor="filterLocationSelect" className="form-label small fw-semibold text-secondary-ev">
          City
        </label>
        <select
          id="filterLocationSelect"
          className="form-select"
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label htmlFor="filterDateSelect" className="form-label small fw-semibold text-secondary-ev">
          Date
        </label>
        <select
          id="filterDateSelect"
          className="form-select"
          value={dateFilter}
          onChange={(e) => onDateFilterChange(e.target.value)}
        >
          <option value="">Any Date</option>
          <option value="this_week">This Week</option>
          <option value="this_month">This Month (Dec 2026)</option>
          <option value="later">2027 &amp; Later</option>
        </select>
      </div>

      <div className="mb-3">
        <label htmlFor="filterPriceSelect" className="form-label small fw-semibold text-secondary-ev">
          Price Range
        </label>
        <select
          id="filterPriceSelect"
          className="form-select"
          value={priceFilter}
          onChange={(e) => onPriceFilterChange(e.target.value)}
        >
          <option value="">Any Price</option>
          <option value="free">Free</option>
          <option value="under_1000">Under ₹1,000</option>
          <option value="1000_3000">₹1,000 – ₹3,000</option>
          <option value="above_3000">Above ₹3,000</option>
        </select>
      </div>

      <div>
        <label htmlFor="filterSortSelect" className="form-label small fw-semibold text-secondary-ev">
          Sort By
        </label>
        <select
          id="filterSortSelect"
          className="form-select"
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value)}
        >
          <option value="upcoming">Upcoming Date</option>
          <option value="popularity">Most Popular</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>
    </div>
  );
}
