'use client';

import { useEffect } from 'react';

export function ScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2 },
    );

    document.querySelectorAll('[data-reveal]').forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, []);

  return null;
}
