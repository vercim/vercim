'use client';

import { useEffect, useState } from 'react';

import { HeroCloudText } from '@/components/ui/hero-cloud-text';
import type { contacts } from '@/data/social';
import { playHoverSound, playSound } from '@/lib/sounds';
import { getMotionEnabled, subscribePreferences } from '@/lib/preferences';

export function ContactList({ maskId, usernames }: { maskId: string; usernames: typeof contacts }) {
  const [flights, setFlights] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<{ platform: string; count: number } | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(null), 1500);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  useEffect(() => subscribePreferences(() => {
    if (!getMotionEnabled()) setFlights({});
  }), []);

  function setFlight(platform: string, flying: boolean) {
    setFlights(current => ({ ...current, [platform]: flying }));
  }

  async function copy(platform: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setCopied(null);
      playSound('error');
      return;
    }
    setFlight(platform, false);
    setCopied(previous => ({ platform, count: (previous?.count ?? 0) + 1 }));
    playSound('toggle');
  }

  return (
    <HeroCloudText maskId={maskId}>
      <ul className="display-type flex flex-col items-start max-[360px]:text-2xl!" role="list">
        {Object.entries(usernames).map(([platform, { username, link, copyText = username }]) => {
          const label = `${platform}: ${link ? '@' : ''}${username}`;
          const active = copied?.platform === platform;
          const flight = flights[platform];
          const interaction = {
            className: 'contact-link',
            onPointerEnter: (event: React.PointerEvent) => {
              if (event.pointerType !== 'touch' && !active && !flight) {
                if (event.pointerType === 'mouse' && !event.buttons) playHoverSound('select');
                if (getMotionEnabled()) setFlight(platform, true);
              }
            },
          };
          const content = (
            <>
              {label}
              <svg
                className="contact-icon"
                data-flying={Boolean(flight)}
                data-active={active}
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                aria-hidden="true"
              >
                <path
                  className="contact-arrow"
                  d="M1.5 18.5 18 2M2.4 2H18V17.6"
                  onAnimationEnd={() => setFlight(platform, false)}
                />
                {!link && (
                  <path
                    key={active ? copied.count : 0}
                    className="contact-check"
                    d="M1.5 10 7.5 16 18.5 3"
                    pathLength="1"
                  />
                )}
              </svg>
            </>
          );

          return (
            <li key={platform}>
              {link ? (
                <a
                  {...interaction}
                  data-sound="open"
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
