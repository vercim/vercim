'use client';

import type { contacts } from '@/data/social';

export function ContactList({ usernames }: { usernames: typeof contacts }) {
  return (
    <ul className="display-type reveal-text flex flex-col items-start" role="list">
      {Object.entries(usernames).map(([platform, { username, link }]) => {
        const label = `${platform}: ${link ? '@' : ''}${username}`;

        return (
          <li key={platform}>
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
                aria-label={`${label} (copy username)`}
                onClick={() => navigator.clipboard?.writeText(username).catch(() => {})}
              >
                {label}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
