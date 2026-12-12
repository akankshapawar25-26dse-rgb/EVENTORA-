import React from 'react';

const CATEGORY_THEMES = {
  Technology: { color: '#4F46E5', soft: 'rgba(79, 70, 229, 0.12)' },
  Music: { color: '#E11D48', soft: 'rgba(225, 29, 72, 0.12)' },
  Business: { color: '#0284C7', soft: 'rgba(2, 132, 199, 0.12)' },
  Workshops: { color: '#D97706', soft: 'rgba(217, 119, 6, 0.12)' },
  Comedy: { color: '#7C3AED', soft: 'rgba(124, 58, 237, 0.12)' },
  Sports: { color: '#059669', soft: 'rgba(5, 150, 105, 0.12)' },
  'Art & Culture': { color: '#EA580C', soft: 'rgba(234, 88, 12, 0.12)' }
};

export default function CategoryCard({ category, count, onClick, tabIndex }) {
  const theme = CATEGORY_THEMES[category.name] || {
    color: '#4F46E5',
    soft: 'rgba(79, 70, 229, 0.12)'
  };

  return (
    <button
      type="button"
      className="ev-category-card"
      tabIndex={tabIndex}
      style={{ '--cat-color': theme.color, '--cat-soft': theme.soft }}
      onClick={onClick}
    >
      <span className="ev-category-icon">
        <i className={`bi ${category.icon}`} />
      </span>
      <div>
        <div className="fw-bold text-dark mb-1">{category.name}</div>
        <div className="small text-secondary-ev" style={{ lineHeight: 1.45 }}>
          {category.description}
        </div>
        {typeof count === 'number' && (
          <div className="small fw-semibold mt-2" style={{ color: theme.color }}>
            {count} {count === 1 ? 'event' : 'events'} →
          </div>
        )}
      </div>
    </button>
  );
}
