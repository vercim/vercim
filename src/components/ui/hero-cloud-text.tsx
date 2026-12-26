import type { ReactNode } from 'react';

export function HeroCloudText({ maskId, alignEnd, children }: {
  maskId: string;
  alignEnd?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={alignEnd ? 'hero-cloud-text self-end' : 'hero-cloud-text'}>
      <canvas id={maskId} aria-hidden="true" />
      {children}
      <div className="hero-cloud-text__overlay" aria-hidden="true" inert>
        {children}
      </div>
    </div>
  );
}
