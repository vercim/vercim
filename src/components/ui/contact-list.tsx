'use client';

import { useEffect, useRef } from 'react';

import type { contacts } from '@/data/social';

export function ContactList({ usernames }: { usernames: typeof contacts }) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const group = list?.closest<HTMLElement>('.hero-cloud-text');
    if (!list || !group || list.closest('[inert]')) return;

    const clearHover = () => {
      group.removeAttribute('data-hovered-contact');
    };

    const updateHover = (event: PointerEvent) => {
      const target = event.target;
      const link = target instanceof Element && list.contains(target)
        ? target.closest('.contact-link')
        : null;
      const platform = link?.parentElement?.dataset.contact;
      if (group.dataset.hoveredContact === platform) return;
      if (platform) group.setAttribute('data-hovered-contact', platform);
      else clearHover();
    };

    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    window.addEventListener('pointermove', updateHover, options);
    list.addEventListener('pointerover', updateHover, options);
    list.addEventListener('pointerout', clearHover, options);
    window.addEventListener('pointercancel', clearHover, options);
    window.addEventListener('blur', clearHover, options);
    return () => controller.abort();
  }, []);

  return (
    <ul ref={listRef} className="display-type flex flex-col items-start max-[360px]:text-2xl!" role="list">
      {Object.entries(usernames).map(([platform, { username, link }]) => {
        const label = `${platform}: ${link ? '@' : ''}${username}`;

        return (
          <li key={platform} data-contact={platform}>
            {link ? (
              <a
                className="contact-link"
                href={link}
                target="_blank"
                rel="noreferrer"
              >
                {label}
              </a>
            ) : (
              <button
                type="button"
                className="contact-link"
                aria-label={`${label} (copy to clipboard)`}
                onClick={() => navigator.clipboard?.writeText(username).catch(() => {})}
              >
                {label}
              </button>
            )}
            <span className="contact-arrow" aria-hidden="true" />
          </li>
        );
      })}
    </ul>
  );
}
