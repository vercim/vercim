'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Character } from '@/lib/character';

interface ArtSlotProps {
  src: string;
  alt: string;
  sizes: string;
  width: number;
  height: number;
  character: Character;
}

export function ArtSlot({ src, alt, sizes, width, height, character }: ArtSlotProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !window.WebGL2RenderingContext || !window.IntersectionObserver) return;

    const controller = new AbortController();
    const { signal } = controller;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const { renderCharacter } = await import('@/lib/character');
        if (signal.aborted) return;
        await renderCharacter(character, canvas, signal);
        if (!signal.aborted) setReady(true);
      } catch (error) {
        if (signal.aborted) return;
        controller.abort();
        console.warn(`Could not render ${character} model`, error);
      }
    }, { rootMargin: '400px' });
    observer.observe(canvas);
    return () => {
      controller.abort();
      observer.disconnect();
    };
  }, [character]);

  return (
    <div className="showcase-art relative">
      <Image
        className="h-auto w-full"
        style={{ opacity: ready ? 0 : 1 }}
        src={src}
        alt={alt}
        sizes={sizes}
        quality={90}
        width={width}
        height={height}
      />
      <div className="absolute inset-0 overflow-hidden [container-type:inline-size]" aria-hidden="true">
        <canvas
          ref={ref}
          className="h-full w-full"
          width={width}
          height={height}
          style={{
            filter: character === 'minecraft'
              ? 'saturate(0.35) drop-shadow(6.5cqw 6.32cqw 0 rgb(0 0 0 / 10%))'
              : 'drop-shadow(-2.4cqw 4.19cqw 0 rgb(0 0 0 / 10%))',
          }}
        />
      </div>
    </div>
  );
}
