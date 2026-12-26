'use client';

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';

type ProjectShowcaseProps = ComponentPropsWithoutRef<'section'> & {
  clips: string[];
};

export function ProjectShowcase({ clips, ...props }: ProjectShowcaseProps) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = section.current;
    if (!root || !clips.length) return;

    const videos = Array.from(root.querySelectorAll<HTMLVideoElement>('.project-slot video'));
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 42.5rem)');
    const pool = new Set(clips);
    const current = new Map<HTMLVideoElement, string>();
    let remaining: string[] = [];
    let visible = false;

    function syncPlayback() {
      for (const video of current.keys()) {
        if (!visible || document.hidden || motion.matches) {
          video.pause();
        } else if (video.paused && !video.ended) {
          video.play().catch(() => {
            // Browsers may block autoplay or interrupt playback on a source change.
          });
        }
      }
    }

    function assign(video: HTMLVideoElement, src: string) {
      current.set(video, src);
      video.muted = true;
      video.src = src;
    }

    function advance(video: HTMLVideoElement) {
      if (!remaining.length) {
        remaining = [...pool].filter(src => ![...current.values()].includes(src));
      }
      if (remaining.length) {
        const index = Math.floor(Math.random() * remaining.length);
        assign(video, remaining.splice(index, 1)[0]);
      } else if (current.size === 1 && video.ended) {
        video.currentTime = 0;
      } else if (current.size === 2 && videos.every(slot => slot.ended)) {
        const [first, second] = current.values();
        const [left, right] = current.keys();
        assign(left, second);
        assign(right, first);
      }
      syncPlayback();
    }

    function onEnded(event: Event) {
      advance(event.currentTarget as HTMLVideoElement);
    }

    function onError(event: Event) {
      const video = event.currentTarget as HTMLVideoElement;
      const failed = current.get(video);
      if (!failed) return;
      pool.delete(failed);
      current.delete(video);
      video.removeAttribute('src');
      video.load();
      advance(video);
      if (current.size === 1) {
        for (const slot of current.keys()) {
          if (slot.ended) advance(slot);
        }
      }
    }

    for (const video of videos) {
      video.addEventListener('ended', onEnded);
      video.addEventListener('error', onError);
    }
    function syncSlots() {
      const active = videos.slice(0, desktop.matches ? 2 : 1);
      for (const video of current.keys()) {
        if (active.includes(video)) continue;
        const src = current.get(video)!;
        current.delete(video);
        remaining.push(src);
        video.removeAttribute('src');
        video.load();
      }
      if (visible) {
        for (const video of active) {
          if (!current.has(video) && current.size < pool.size) advance(video);
        }
      }
      syncPlayback();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncSlots();
    });
    observer.observe(root);
    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', syncPlayback);
    desktop.addEventListener('change', syncSlots);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      motion.removeEventListener('change', syncPlayback);
      desktop.removeEventListener('change', syncSlots);
      for (const video of videos) {
        video.removeEventListener('ended', onEnded);
        video.removeEventListener('error', onError);
        video.removeAttribute('src');
        video.load();
      }
    };
  }, [clips]);

  return <section ref={section} {...props} />;
}

export function ProjectSlot({ className = '' }: { className?: string }) {
  const [focused, setFocused] = useState(false);
  const pointerType = useRef<string>(null);

  return (
    <button
      type="button"
      className={`project-slot ${className}`}
      aria-label="Highlight gameplay"
      aria-pressed={focused}
      onPointerDown={event => {
        pointerType.current = event.pointerType;
      }}
      onClick={event => {
        if (event.detail && pointerType.current === 'mouse') return;
        setFocused(value => !value);
      }}
      onBlur={() => setFocused(false)}
    >
      <video className="pointer-events-none size-full object-cover" draggable={false} muted playsInline preload="metadata" />
    </button>
  );
}
