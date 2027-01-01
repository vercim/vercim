'use client';

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';

import { playSound } from '@/lib/sounds';

type ProjectShowcaseProps = ComponentPropsWithoutRef<'section'> & {
  clips: string[];
};

export function ProjectShowcase({ clips, ...props }: ProjectShowcaseProps) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = section.current;
    if (!root || !clips.length) return;

    const slots = Array.from(root.querySelectorAll<HTMLElement>('.project-slot'), element => {
      const [current, next] = element.querySelectorAll('video');
      current.hidden = false;
      next.hidden = true;
      return { element, current, next, visible: false, enabled: false };
    });
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pool = new Set(clips);
    const assigned = new Map<HTMLVideoElement, string>();
    let remaining: string[] = [];

    function assign(video: HTMLVideoElement, src: string) {
      assigned.set(video, src);
      video.removeAttribute('data-ready');
      video.muted = true;
      video.src = src;
    }

    function fill(video: HTMLVideoElement) {
      if (assigned.has(video)) return;
      if (!remaining.length) {
        const reserved = new Set(assigned.values());
        remaining = [...pool].filter(src => !reserved.has(src));
      }
      if (remaining.length) {
        const index = Math.floor(Math.random() * remaining.length);
        assign(video, remaining.splice(index, 1)[0]);
      }
    }

    function release(video: HTMLVideoElement) {
      if (!assigned.delete(video)) return;
      video.removeAttribute('data-ready');
      video.removeAttribute('src');
      video.load();
    }

    function syncPlayback() {
      const active = slots.filter(slot => slot.enabled);
      for (const slot of active) {
        if (assigned.has(slot.next) && (slot.current.ended || !assigned.has(slot.current))) {
          // Keep the last frame visible until the buffered player can take over.
          if (slot.next.readyState < HTMLMediaElement.HAVE_CURRENT_DATA &&
              slot.next.networkState === HTMLMediaElement.NETWORK_LOADING) continue;
          release(slot.current);
          slot.current.hidden = true;
          slot.next.hidden = false;
          [slot.current, slot.next] = [slot.next, slot.current];
        }
        fill(slot.current);
      }

      // With only two clips, wait for both players before exchanging sources.
      if (pool.size === 2 && active.length === 2 && active.every(slot => slot.current.ended)) {
        const [left, right] = active.map(slot => slot.current);
        const first = assigned.get(left);
        const second = assigned.get(right);
        if (first && second) {
          assign(left, second);
          assign(right, first);
        }
      }

      // Give a waiting player first choice when there are fewer spare clips than cards.
      for (const { current, next } of active) {
        if (current.ended && pool.size > active.length) fill(next);
      }

      for (const { current, next, visible } of active) {
        if (!visible || document.hidden || motion.matches) {
          current.pause();
          continue;
        }
        if (!assigned.has(current)) continue;
        if (current.ended && pool.size === 1) current.currentTime = 0;
        if (current.paused && !current.ended) {
          current.play().catch(() => {
            // Browsers may block autoplay or interrupt playback on a source change.
          });
        }
        if (!current.paused) fill(next);
      }
    }

    function onLoadedData(event: Event) {
      const video = event.currentTarget as HTMLVideoElement;
      video.setAttribute('data-ready', '');
      syncPlayback();
    }

    function onError(event: Event) {
      const video = event.currentTarget as HTMLVideoElement;
      const failed = assigned.get(video);
      if (!failed || !video.error) return;
      pool.delete(failed);
      release(video);
      syncPlayback();
    }

    const observer = new IntersectionObserver(entries => {
      for (const slot of slots) {
        const entry = entries.find(entry => entry.target === slot.element);
        if (entry) slot.visible = entry.isIntersecting;
      }
      syncPlayback();
    });

    // Start loading before scrolling, skipping cards hidden by the mobile layout.
    const resize = new ResizeObserver(() => {
      for (const slot of slots) {
        slot.enabled = slot.element.offsetWidth > 0;
        if (!slot.enabled) {
          release(slot.current);
          release(slot.next);
        }
      }
      syncPlayback();
    });

    for (const { element, current, next } of slots) {
      observer.observe(element);
      resize.observe(element);
      for (const video of [current, next]) {
        video.addEventListener('ended', syncPlayback);
        video.addEventListener('loadeddata', onLoadedData);
        video.addEventListener('suspend', syncPlayback);
        video.addEventListener('error', onError);
      }
    }
    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', syncPlayback);

    return () => {
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      motion.removeEventListener('change', syncPlayback);
      for (const { current, next } of slots) {
        for (const video of [current, next]) {
          video.removeEventListener('ended', syncPlayback);
          video.removeEventListener('loadeddata', onLoadedData);
          video.removeEventListener('suspend', syncPlayback);
          video.removeEventListener('error', onError);
          release(video);
        }
      }
    };
  }, [clips]);

  return <section ref={section} {...props} />;
}

export function ProjectSlot() {
  const [focused, setFocused] = useState(false);
  const pointerType = useRef<string>(null);

  return (
    <button
      type="button"
      className="project-slot"
      aria-label="Highlight gameplay"
      aria-pressed={focused}
      onPointerDown={event => {
        pointerType.current = event.pointerType;
      }}
      onClick={event => {
        if (event.detail && pointerType.current === 'mouse') return;
        playSound('toggle');
        setFocused(value => !value);
      }}
      onBlur={() => setFocused(false)}
    >
      <video className="pointer-events-none size-full object-cover" draggable={false} muted playsInline preload="auto" />
      <video className="pointer-events-none size-full object-cover" draggable={false} muted playsInline preload="auto" hidden />
    </button>
  );
}
