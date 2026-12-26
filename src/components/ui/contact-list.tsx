'use client';

import { useState } from 'react';

import { HeroCloudText } from '@/components/ui/hero-cloud-text';
import type { contacts } from '@/data/social';

export function ContactList({ maskId, usernames }: { maskId: string; usernames: typeof contacts }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [copies, setCopies] = useState<Record<string, number>>({});

  function copyContact(platform: string, username: string) {
    navigator.clipboard?.writeText(username).then(() => {
      setCopies(previous => ({
        ...previous,
        [platform]: (previous[platform] ?? 0) + 1,
      }));
    }).catch(() => {});
  }

  return (
    <HeroCloudText maskId={maskId}>
      <ul className="display-type flex flex-col items-start max-[360px]:text-2xl!" role="list">
        {Object.entries(usernames).map(([platform, { username, link }]) => {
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
                  onClick={() => copyContact(platform, username)}
                >
                  {label}
                </button>
              )}
              <span
                key={copies[platform] ?? 0}
                data-copied={Boolean(copies[platform])}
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
