'use client';

import { useEffect, useState } from 'react';

import { HeroCloudText } from '@/components/ui/hero-cloud-text';
import type { contacts } from '@/data/social';

export function ContactList({ maskId, usernames }: { maskId: string; usernames: typeof contacts }) {
  const [feedback, setFeedback] = useState<{ platform: string; id: number } | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(null), 1500);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  function activate(platform: string) {
    setFeedback(previous => ({ platform, id: (previous?.id ?? 0) + 1 }));
  }

  async function copy(platform: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      activate(platform);
    } catch {
      setFeedback(null);
    }
  }

  return (
    <HeroCloudText maskId={maskId}>
      <ul className="display-type flex flex-col items-start max-[360px]:text-2xl!" role="list">
        {Object.entries(usernames).map(([platform, { username, link, copyText = username }]) => {
          const label = `${platform}: ${link ? '@' : ''}${username}`;
          const active = feedback?.platform === platform;
          const content = (
            <>
              {label}
              <svg
                key={link && active ? feedback.id : 0}
                className="contact-icon"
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
                  className="contact-link"
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => activate(platform)}
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  className="contact-link"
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
