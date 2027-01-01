'use client';

import { useEffect, useSyncExternalStore } from 'react';

import { getDefaultPreference, getMotionEnabled, getSoundEnabled, setPreference, subscribePreferences } from '@/lib/preferences';
import { playSound } from '@/lib/sounds';

export function SiteFooter() {
  const motion = useSyncExternalStore(subscribePreferences, getMotionEnabled, getDefaultPreference);
  const sound = useSyncExternalStore(subscribePreferences, getSoundEnabled, getDefaultPreference);

  function toggle(preference: 'motion' | 'sound', enabled: boolean) {
    setPreference(preference, !enabled);
    // Confirm disabling sound once, even though all other cues are now muted.
    playSound(enabled ? 'error' : 'success', preference === 'sound');
  }

  useEffect(() => {
    const about = document.getElementById('about');
    if (!about) return;

    const root = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => {
      root.toggleAttribute('data-near-page-end', entry.isIntersecting);
    });

    observer.observe(about);

    return () => {
      observer.disconnect();
      root.removeAttribute('data-near-page-end');
    };
  }, []);

  return (
    <footer className="grid min-h-header grid-cols-[1fr_auto] items-center gap-x-4 bg-dark px-5 font-normal text-on-dark">
      <div className="site-nav footer-preferences" role="group" aria-label="Preferences">
        <button type="button" className="site-nav-link cursor-pointer whitespace-nowrap" aria-label="Motion" aria-pressed={motion} onClick={() => toggle('motion', motion)}>
          motion {motion ? 'on' : 'off'}
        </button>
        <button type="button" className="site-nav-link cursor-pointer whitespace-nowrap" aria-label="Sound" aria-pressed={sound} onClick={() => toggle('sound', sound)}>
          sound {sound ? 'on' : 'off'}
        </button>
      </div>
      <a data-sound="tap" className="site-nav site-nav-link justify-self-end whitespace-nowrap" href="#top">go back</a>
    </footer>
  );
}
