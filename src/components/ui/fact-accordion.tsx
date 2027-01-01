'use client';

import { play } from '@anaarsonist/ruido';
import { useEffect, useRef, useState } from 'react';

import { BentoIcon, type BentoIconName } from '@/components/ui/bento-icon';

const facts: { icon: BentoIconName; topic: string; hint: string }[] = [
  {
    icon: 'mods',
    topic: 'Tech Stack',
    hint: "4+ years in Python, 2+ years as a Lua developer, experienced with backend and web development, data bases. At the moment, I primarily work with Java.",
  },
  {
    icon: 'speed',
    topic: 'Delivery',
    hint: 'Rapid execution from concept to initial MVP, idea validation, and testing, all the way to a production release.',
  },
  {
    icon: 'payment',
    topic: 'Payment',
    hint: 'I accept payment in crypto, other options can be discussed on a case-by-case basis.',
  },
];

export function FactAccordion({ certificationHint }: { certificationHint: string }) {
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  const [opened, setOpened] = useState<BentoIconName | null>(null);
  const allFacts = [...facts, { icon: 'rank' as const, topic: 'Certification', hint: certificationHint }];

  useEffect(() => {
    const fieldset = fieldsetRef.current;
    if (!fieldset) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (target instanceof HTMLInputElement && fieldset.contains(target)) {
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          window.scrollBy({ top: event.key === 'ArrowUp' ? -40 : 40, behavior: 'instant' });
        }
        return;
      }

      const backward = event.key === 'ArrowLeft';
      if (!backward && event.key !== 'ArrowRight') return;

      if (target === document.body) {
        const { top, bottom } = fieldset.getBoundingClientRect();
        if (top >= window.innerHeight || bottom <= 0) return;
      } else if (!(target instanceof HTMLButtonElement && fieldset.contains(target))) {
        return;
      }

      const radios = Array.from(fieldset.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
      const current = radios.findIndex((radio) => radio.checked);
      if (current < 0) return;

      event.preventDefault();
      const next = radios[(current + (backward ? -1 : 1) + radios.length) % radios.length];
      next.focus();
      next.click();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <fieldset ref={fieldsetRef} className="bento-facts">
      <legend className="sr-only">Facts about working with me</legend>
      {allFacts.map(({ icon, topic, hint }, index) => (
        <div key={icon} className="bento-fact">
          <input
            id={`fact-${icon}`}
            type="radio"
            name="about-fact"
            className="absolute inset-0 z-10 size-full cursor-pointer opacity-0 checked:pointer-events-none"
            aria-describedby={`hint-${icon}`}
            defaultChecked={index === 0}
            onChange={() => {
              play('close', { volume: 0.6 });
              play('open', { delay: 0.06 });
              setOpened(icon);
            }}
          />
          <label className="bento-fact-topic" htmlFor={`fact-${icon}`}>{topic}</label>
          <div className="bento-fact-reveal">
            <div className="min-h-0 overflow-hidden">
              <div className="bento-fact-content">
                <span
                  className="bento-fact-expanded-topic absolute inset-s-5 top-5 hidden text-base font-medium desktop:block"
                  aria-hidden="true"
                >
                  {topic}
                </span>
                <BentoIcon name={icon} topic={topic} active={opened === icon} />
                <p id={`hint-${icon}`} className="max-w-[32ch] text-base leading-snug font-normal text-pretty wrap-anywhere lg:text-lg xl:text-xl">
                  {hint}
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </fieldset>
  );
}
