'use client';

import { Lottie, type LottieHandle } from 'lottie-react';
import { useCallback, useEffect, useRef } from 'react';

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
  const reduceMotion = useRef(false);

  useEffect(() => {
    reduceMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const play = useCallback(() => {
    const lottie = lottieRef.current;
    if (!lottie || reduceMotion.current) return;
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
    if (active && !reduceMotion.current) {
      play();
      return;
    }
    if (marker) lottie.seek({ marker });
    else lottie.seek({ percent: 50 });
  };

  return (
    <button
      type="button"
      className="bento-icon"
      aria-label={`Play ${topic} animation`}
      onClick={play}
    >
      <Lottie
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
