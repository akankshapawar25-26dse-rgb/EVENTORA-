import { useEffect } from 'react';

/**
 * Observes elements with `.ev-reveal` and adds `.is-visible` when they enter the viewport.
 */
export default function useScrollReveal(dependencyKey = '') {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.ev-reveal'));
    if (elements.length === 0) return undefined;

    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [dependencyKey]);
}
