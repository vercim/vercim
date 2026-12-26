'use client';

import { useState } from 'react';

import { HeroCloudText } from '@/components/ui/hero-cloud-text';
import type { contacts } from '@/data/social';

export function ContactList({ maskId, usernames }: { maskId: string; usernames: typeof contacts }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);

  return (
    <HeroCloudText maskId={maskId}>
      <ul className="display-type flex flex-col items-start max-[360px]:text-2xl!" role="list">
        {Object.entries(usernames).map(([platform, { username, link, copyText = username }]) => {
          const label = `${platform}: ${link ? '@' : ''}${username}`;

          const interaction = {
            className: 'contact-link',
            onPointerEnter: () => setHovered(platform),
            onPointerLeave: () => setHovered(null),
            onPointerCancel: () => setHovered(null),
            onFocus: (event: React.FocusEvent) => {
              if (event.currentTarget.matches(':focus-visible')) setFocused(platform);
            },
            onBlur: () => setFocused(null),
          };

          return (
            <li key={platform}>
              {link ? (
                <a
                  {...interaction}
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {label}
                </a>
              ) : (
                <button
                  type="button"
                  {...interaction}
                  aria-label={`${label} (copy to clipboard)`}
                  onClick={() => navigator.clipboard?.writeText(copyText).catch(() => {})}
                >
                  {label}
                </button>
              )}
              <span
                className="contact-arrow"
                data-visible={(hovered ?? focused) === platform}
                aria-hidden="true"
              />
            </li>
          );
        })}
      </ul>
    </HeroCloudText>
  );
}
