import React, { useState } from 'react';
import CategoryCard from './CategoryCard';

export default function CategoryCarousel({ categories, getCount, onSelect }) {
  const [paused, setPaused] = useState(false);
  const repeatedCategories = [...categories, ...categories];

  return (
    <div
      className={`ev-category-carousel ${paused ? 'is-paused' : ''}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <div className="ev-category-viewport">
        <div className="ev-category-track" style={{ '--category-count': categories.length }}>
          {repeatedCategories.map((category, index) => {
            const isDuplicate = index >= categories.length;
            return (
              <div
                className={`ev-category-slide ${isDuplicate ? 'is-loop-duplicate' : ''}`}
                key={`${category.category_id}-${isDuplicate ? 'loop' : 'original'}`}
                aria-hidden={isDuplicate ? 'true' : undefined}
              >
                <CategoryCard
                  category={category}
                  count={getCount(category)}
                  onClick={() => onSelect(category.name)}
                  tabIndex={isDuplicate ? -1 : undefined}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
