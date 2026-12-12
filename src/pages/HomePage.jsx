import React, { useEffect, useState } from 'react';
import CategoryCarousel from '../components/CategoryCarousel';
import EventGrid from '../components/EventGrid';
import { useEventora } from '../context/EventoraContext';
import { EVENTORA_HERO_IMAGES, EVENTORA_TESTIMONIALS } from '../data/eventoraData';
import { getDashboardRoute } from '../utils/formatters';
import useScrollReveal from '../utils/useScrollReveal';

export default function HomePage({ navigate }) {
  const { events, categories, currentUser, showToast, seedDataEnabled } = useEventora();
  useScrollReveal('landing');
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const publishedEvents = events.filter((e) => e.status !== 'draft' && e.status !== 'suspended');
  const featuredEvents = publishedEvents.filter((e) => e.is_featured).slice(0, 6);
  const featuredPreviewEvents = featuredEvents.filter(
    (event) => event.title.trim().toLowerCase() !== 'startup connect mumbai'
  );
  const heroEvents = featuredEvents.length ? featuredEvents.slice(0, 4) : publishedEvents.slice(0, 4);
  const activeHeroEvent = heroEvents[heroSlide] || null;

  useEffect(() => {
    if (heroPaused || heroEvents.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setHeroSlide((current) => (current + 1) % heroEvents.length), 5200);
    return () => window.clearInterval(timer);
  }, [heroPaused, heroEvents.length]);

  const handleExploreClick = () => {
    if (currentUser) {
      navigate('/events');
    } else {
      showToast('Sign in to explore the full event directory.', 'info');
      navigate('/login?next=/events');
    }
  };

  const handleCategoryClick = (categoryName) => {
    const target = `/events?category=${encodeURIComponent(categoryName)}`;
    if (currentUser) {
      navigate(target);
    } else {
      showToast(`Sign in to browse ${categoryName} events.`, 'info');
      navigate(`/login?next=${encodeURIComponent(target)}`);
    }
  };

  return (
    <div className="ev-page-enter">
      {/* 1. Hero Section */}
      <header className="ev-landing-hero">
        <div className="ev-hero-glow-1" aria-hidden="true" />
        <div className="ev-hero-glow-2" aria-hidden="true" />
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="ev-eyebrow ev-animate-fade-up">
                <span className="ev-pulse-dot" />
                <span>Curated Live Experiences</span>
              </div>
              <h1 className="ev-hero-headline ev-animate-fade-up ev-animate-delay-1">
                Find your next <span className="ev-hero-highlight">unforgettable</span> experience.
              </h1>
              <p className="ev-hero-lead ev-animate-fade-up ev-animate-delay-2">
                Discover events, connect with people and experience something new. From tech conferences and live concerts to hands-on workshops and comedy nights.
              </p>
              <div className="d-flex flex-wrap gap-3 ev-animate-fade-up ev-animate-delay-3">
                <button type="button" className="btn-ev-primary px-4 py-3" onClick={handleExploreClick}>
                  <span>Explore Events</span>
                  <i className="bi bi-arrow-right" />
                </button>
                {currentUser ? (
                  <button
                    type="button"
                    className="btn-ev-outline px-4 py-3"
                    onClick={() => navigate(getDashboardRoute(currentUser.role))}
                  >
                    <span>Go to Dashboard</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-ev-outline px-4 py-3"
                    onClick={() => navigate('/register')}
                  >
                    <span>Create an Account</span>
                  </button>
                )}
              </div>
            </div>

            <div className="col-lg-6 ev-animate-fade-up ev-animate-delay-2">
              <div
                className="ev-hero-media-frame"
                onMouseEnter={() => setHeroPaused(true)}
                onMouseLeave={() => setHeroPaused(false)}
                onFocus={() => setHeroPaused(true)}
                onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setHeroPaused(false); }}
              >
                <img
                  key={activeHeroEvent?.event_id || heroSlide}
                  className="ev-hero-slide-image"
                  src={activeHeroEvent?.image_url || EVENTORA_HERO_IMAGES.main}
                  alt={activeHeroEvent ? `${activeHeroEvent.title} on Eventora` : 'Audience gathered at a live conference keynote on Eventora'}
                />
                <div className="ev-hero-caption-card ev-float-card">
                  <div>
                    <div className="small fw-semibold" style={{ color: '#A5B4FC' }}>{activeHeroEvent?.category || 'Featured This Month'}</div>
                    <div className="fw-semibold text-white">{activeHeroEvent?.title || 'Mumbai Tech Summit 2026 & Live Festivals'}</div>
                  </div>
                  <button
                    type="button"
                    className="btn-ev-accent py-2 px-3 small flex-shrink-0"
                    onClick={handleExploreClick}
                  >
                    Preview
                  </button>
                </div>
                {heroEvents.length > 1 && (
                  <div className="ev-hero-slide-dots" aria-label="Featured event slides">
                    {heroEvents.map((event, index) => (
                      <button
                        key={event.event_id}
                        type="button"
                        className={heroSlide === index ? 'active' : ''}
                        aria-label={`Show featured event ${index + 1}: ${event.title}`}
                        aria-current={heroSlide === index ? 'true' : undefined}
                        onClick={() => setHeroSlide(index)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Featured Event Previews */}
      <section className="ev-section bg-offwhite border-bottom border-ev">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-5 ev-reveal">
            <div>
              <span className="ev-eyebrow">Featured Previews</span>
              <h2 className="ev-section-title mb-2">Handpicked events happening soon</h2>
              <p className="ev-section-subtitle mb-0">
                Get a glimpse of upcoming conferences, concerts, workshops, and live shows. Sign in to unlock full details and instant booking.
              </p>
            </div>
            <button type="button" className="btn-ev-outline" onClick={handleExploreClick}>
              <span>View All Events</span>
              <i className="bi bi-arrow-right" />
            </button>
          </div>

          <div className="ev-reveal">
            <EventGrid events={featuredPreviewEvents} navigate={navigate} isPreview={!currentUser} connected />
          </div>
        </div>
      </section>

      {/* 3. Event Categories */}
      <section className="ev-section">
        <div className="container">
          <div className="mb-5 ev-reveal">
            <span className="ev-eyebrow">Categories</span>
            <h2 className="ev-section-title">Browse by interest</h2>
            <p className="ev-section-subtitle mb-0">
              Explore curated experiences across seven vibrant categories tailored to your interests.
            </p>
          </div>

          <div className="ev-reveal">
            <CategoryCarousel
              categories={categories}
              getCount={(cat) => publishedEvents.filter(
                (event) => event.category.toLowerCase() === cat.name.toLowerCase()
              ).length}
              onSelect={handleCategoryClick}
            />
          </div>
        </div>
      </section>

      {/* 4. How Eventora Works */}
      <section id="how-it-works" className="ev-section bg-offwhite border-top border-bottom border-ev">
        <div className="container">
          <div className="text-center mx-auto mb-5 ev-reveal" style={{ maxWidth: 620 }}>
            <span className="ev-eyebrow">How It Works</span>
            <h2 className="ev-section-title">From discovery to your seat in three steps</h2>
            <p className="ev-section-subtitle mx-auto mb-0">
              No clutter, no hidden steps. Eventora makes finding and booking tickets effortless.
            </p>
          </div>

          <div className="row g-4 ev-reveal">
            <div className="col-md-4">
              <div className="ev-step-card">
                <div className="ev-step-num">1</div>
                <h3 className="h5 fw-bold mb-2">Discover events</h3>
                <p className="text-secondary-ev small mb-0">
                  Filter curated events by city, category, date, or ticket price to find experiences that match your schedule.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="ev-step-card">
                <div className="ev-step-num">2</div>
                <h3 className="h5 fw-bold mb-2">Choose your experience</h3>
                <p className="text-secondary-ev small mb-0">
                  Review event schedules, venue details, organizer profiles, and transparent ticket tiers before you commit.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="ev-step-card">
                <div className="ev-step-num">3</div>
                <h3 className="h5 fw-bold mb-2">Book your tickets</h3>
                <p className="text-secondary-ev small mb-0">
                  Reserve seats in seconds and access your verified digital passes anytime from your personal dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why Choose Eventora / About */}
      <section id="about" className="ev-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-5 ev-reveal">
              <span className="ev-eyebrow">Why Eventora</span>
              <h2 className="ev-section-title">Built for attendees and organizers alike</h2>
              <p className="ev-section-subtitle">
                Whether you are attending your first local workshop or hosting a national conference, Eventora keeps every detail organized and transparent.
              </p>
              <div className="d-flex flex-column gap-3 mt-4">
                <div className="d-flex gap-3">
                  <span className="ev-category-icon flex-shrink-0">
                    <i className="bi bi-shield-check" />
                  </span>
                  <div>
                    <div className="fw-semibold text-dark">Verified Organizers &amp; Venues</div>
                    <div className="small text-secondary-ev">Every listed event includes clear venue details, schedules, and organizer information.</div>
                  </div>
                </div>
                <div className="d-flex gap-3">
                  <span className="ev-category-icon flex-shrink-0">
                    <i className="bi bi-ticket-perforated" />
                  </span>
                  <div>
                    <div className="fw-semibold text-dark">Instant Digital Passes</div>
                    <div className="small text-secondary-ev">Your confirmed bookings and check-in references are always ready in your dashboard.</div>
                  </div>
                </div>
                <div className="d-flex gap-3">
                  <span className="ev-category-icon flex-shrink-0">
                    <i className="bi bi-bookmark-heart" />
                  </span>
                  <div>
                    <div className="fw-semibold text-dark">Personalized Watchlist</div>
                    <div className="small text-secondary-ev">Save interesting events to your wishlist and come back whenever you are ready to book.</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7 ev-reveal">
              <div className="row g-4">
                {(seedDataEnabled ? EVENTORA_TESTIMONIALS : []).map((t) => (
                  <div key={t.name} className="col-md-6">
                    <div className="ev-step-card h-100">
                      <div className="d-flex gap-1 text-warning mb-3 small">
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <i key={idx} className="bi bi-star-fill" />
                        ))}
                      </div>
                      <p className="small text-dark mb-4">“{t.quote}”</p>
                      <div className="fw-semibold small text-dark">{t.name}</div>
                      <div className="small text-secondary-ev">{t.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Host an Event CTA */}
      <section id="host-event" className="ev-section-sm pb-5">
        <div className="container">
          <div className="ev-host-banner ev-reveal">
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <span className="ev-eyebrow">For Organizers</span>
                <h2 className="ev-section-title">Host your next event on Eventora</h2>
                <p className="ev-section-subtitle mb-4">
                  Publish events in minutes, manage multiple ticket tiers, track bookings, and check in attendees from a dedicated organizer studio.
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="btn-ev-accent px-4 py-3"
                    onClick={() => navigate('/register?role=organizer')}
                  >
                    <span>Start Hosting</span>
                    <i className="bi bi-arrow-right" />
                  </button>
                  <button
                    type="button"
                    className="btn-ev-outline px-4 py-3"
                    onClick={() => navigate('/login')}
                  >
                    <span>Organizer Login</span>
                  </button>
                </div>
              </div>
              <div className="col-lg-5">
                <div className="rounded-4 overflow-hidden border border-ev shadow-sm" style={{ aspectRatio: '16 / 10' }}>
                  <img
                    src={EVENTORA_HERO_IMAGES.host}
                    alt="Event organizer speaking on stage at a live conference"
                    className="w-100 h-100 object-fit-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
