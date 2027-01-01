'use client';

import { useEffect, useState } from 'react';

import { HeroCloudText } from '@/components/ui/hero-cloud-text';
import type { contacts } from '@/data/social';

export function ContactList({ maskId, usernames }: { maskId: string; usernames: typeof contacts }) {
  const [flights, setFlights] = useState<Record<string, 'pending' | 'flying' | null>>({});
  const [copied, setCopied] = useState<{ platform: string } | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(null), 1500);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  function setFlight(platform: string, phase: 'pending' | 'flying' | null) {
    setFlights(current => ({ ...current, [platform]: phase }));
  }

  async function copy(platform: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setFlight(platform, null);
      setCopied({ platform });
    } catch {
      setCopied(null);
    }
  }

  return (
    <HeroCloudText maskId={maskId}>
      <ul className="display-type flex flex-col items-start max-[360px]:text-2xl!" role="list">
        {Object.entries(usernames).map(([platform, { username, link, copyText = username }]) => {
          const label = `${platform}: ${link ? '@' : ''}${username}`;
          const active = copied?.platform === platform;
          const flight = flights[platform];
          function cancelPendingFlight() {
            setFlights(current => current[platform] === 'pending'
              ? { ...current, [platform]: null }
              : current);
          }

          const interaction = {
            className: 'contact-link',
            onPointerEnter: (event: React.PointerEvent) => {
              if (event.pointerType !== 'touch' && !active && !flight) {
                setFlight(platform, 'pending');
              }
            },
            onPointerLeave: cancelPendingFlight,
            onPointerCancel: cancelPendingFlight,
          };
          const content = (
            <>
              {label}
              <svg
                className="contact-icon"
                data-flying={Boolean(flight)}
                onAnimationStart={() => setFlight(platform, 'flying')}
                onAnimationEnd={() => setFlight(platform, null)}
                data-active={active}
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                aria-hidden="true"
              >
                <path className="contact-arrow" d="M1.5 18.5 18 2M2.4 2H18V17.6" />
                {!link && <path className="contact-check" d="M1.5 10 7.5 16 18.5 3" pathLength="1" />}
              </svg>
            </>
          );

          return (
            <li key={platform}>
              {link ? (
                <a
                  {...interaction}
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  {...interaction}
                  aria-label={active ? `${label} (copied)` : `${label} (copy to clipboard)`}
                  onClick={() => copy(platform, copyText)}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </HeroCloudText>
  );
}
