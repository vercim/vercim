'use client';

import { Lottie, type LottieHandle } from 'lottie-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getMotionEnabled, subscribePreferences } from '@/lib/preferences';

import payment from '@/assets/lottie/payment.json';
import clock from '@/assets/lottie/clock.json';
import layers from '@/assets/lottie/layers.json';
import medalFirstPlace from '@/assets/lottie/medal-first-place.json';

const animations = {
  speed: clock,
  payment,
  mods: layers,
  rank: medalFirstPlace,
};

export type BentoIconName = keyof typeof animations;

export function BentoIcon({ name, topic, active }: { name: BentoIconName; topic: string; active: boolean }) {
  const marker = name === 'mods' ? 'hover-pinch' : undefined;
  const lottieRef = useRef<LottieHandle>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => subscribePreferences(() => {
    if (!getMotionEnabled()) lottieRef.current?.pause();
  }), []);

  const play = useCallback(() => {
    const lottie = lottieRef.current;
    if (!lottie || !getMotionEnabled()) return;
    if (marker) {
      lottie.playSegments({ marker });
      return;
    }
    lottie.stop();
    lottie.play();
  }, [marker]);

  useEffect(() => {
    if (active) play();
  }, [active, play]);

  const handleReady = () => {
    const lottie = lottieRef.current;
    if (!lottie) return;
    setReady(true);
    if (active && getMotionEnabled()) {
      play();
      return;
    }
    if (marker) lottie.seek({ marker });
    else lottie.seek({ percent: 50 });
  };

  return (
    <button
      type="button"
      className="bento-icon relative"
      aria-label={`Play ${topic} animation`}
      data-sound="tap"
      onClick={play}
    >
      {name === 'mods' && !ready && (
        <svg
          aria-hidden="true"
          className="absolute inset-0 size-full"
          viewBox="0 0 240 240"
          fill="none"
          stroke="currentColor"
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M120 27.5 212.5 82.5 120 137.5 27.5 82.5Z M27.5 122.5 120 177.5 212.5 122.5 M27.5 162.5 120 217.5 212.5 162.5" />
        </svg>
      )}
      <Lottie
        className={name === 'mods' && !ready ? 'opacity-0' : undefined}
        aria-hidden="true"
        lottieRef={lottieRef}
        src={animations[name]}
        autoplay={false}
        loop={false}
        subscriptions={{ ready: handleReady }}
        rendererSettings={{ preserveAspectRatio: 'xMidYMid meet' }}
      />
    </button>
  );
}
