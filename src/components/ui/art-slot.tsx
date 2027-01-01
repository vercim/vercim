'use client';

import { useEffect, useRef, useState } from 'react';
import { preload } from 'react-dom';
import { characterModels, type Character } from '@/data/characters';

interface ArtSlotProps {
  alt: string;
  width: number;
  height: number;
  character: Character;
}

export function ArtSlot({ alt, width, height, character }: ArtSlotProps) {
  preload(characterModels[character], { as: 'fetch', crossOrigin: 'anonymous' });
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !window.WebGL2RenderingContext || !window.IntersectionObserver) return;

    const controller = new AbortController();
    const { signal } = controller;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setReady(true);
    });

    async function prepare(target: HTMLCanvasElement) {
      try {
        const { renderCharacter } = await import('@/lib/character');
        if (signal.aborted) return;
        await renderCharacter(character, target, signal);
        if (!signal.aborted) observer.observe(target);
      } catch (error) {
        if (signal.aborted) return;
        controller.abort();
        console.warn(`Could not render ${character} model`, error);
      }
    }

    void prepare(canvas);
    return () => {
      controller.abort();
      observer.disconnect();
    };
  }, [character]);

  return (
    <div
      className="showcase-art relative overflow-hidden [container-type:inline-size]"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <canvas
        ref={ref}
        role="img"
        aria-label={alt}
        className="absolute inset-0 h-full w-full"
        width={width}
        height={height}
        style={{
          opacity: ready ? 1 : 0,
          filter: character === 'minecraft'
            ? 'saturate(0.35) drop-shadow(6.5cqw 6.32cqw 0 rgb(0 0 0 / 10%))'
            : 'drop-shadow(-2.4cqw 4.19cqw 0 rgb(0 0 0 / 10%))',
        }}
      />
    </div>
  );
}
