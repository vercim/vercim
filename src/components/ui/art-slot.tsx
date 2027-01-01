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

    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const { renderCharacter } = await import('@/lib/character');
        if (!canvas.isConnected) return;
        await renderCharacter(character, canvas);
        if (canvas.isConnected) setReady(true);
      } catch (error) {
        console.warn(`Could not render ${character} model`, error);
      }
    }, { rootMargin: '400px' });
    observer.observe(canvas);
    return () => observer.disconnect();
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
      <canvas
        ref={ref}
        className="absolute inset-0 h-full w-full"
        width={width}
        height={height}
        aria-hidden="true"
        style={{ filter: character === 'minecraft' ? 'saturate(0.35)' : undefined }}
      />
    </div>
  );
}
