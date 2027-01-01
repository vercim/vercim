import { initializePreferences } from '@/lib/preferences';
import { playHoverSound, playSound, prepareSounds, unlockAudio } from '@/lib/sounds';

initializePreferences();
prepareSounds();

// Mouse activation starts on pointerdown; touch and pen activation starts on pointerup.
for (const type of ['pointerdown', 'pointerup', 'keydown', 'click'] as const) {
  document.addEventListener(type, event => {
    if (!event.isTrusted) return;
    if (event instanceof KeyboardEvent && (event.repeat || event.key === 'Escape' || event.metaKey || event.ctrlKey || event.altKey)) return;
    if (event instanceof PointerEvent && (
      (type === 'pointerdown' && (event.pointerType !== 'mouse' || event.button !== 0)) ||
      (type === 'pointerup' && event.pointerType === 'mouse')
    )) return;
    unlockAudio();
  }, { capture: true, passive: true });
}

let lastPointerType: string | undefined;

document.addEventListener('pointerdown', event => {
  lastPointerType = event.pointerType;
  if (event.pointerType !== 'mouse' || event.button !== 0 || !(event.target instanceof Element)) return;
  if (event.target.closest('[data-sound="tap"]')) playSound('tap');
});

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const control = event.target.closest('[data-sound]');
  if (control?.getAttribute('data-sound') === 'open') playSound('open');
  // Some browsers dispatch click as MouseEvent even after a touch or pen gesture.
  const pointerType = event instanceof PointerEvent ? event.pointerType || lastPointerType : lastPointerType;
  if (control?.getAttribute('data-sound') === 'tap' && (event.detail === 0 || pointerType !== 'mouse')) playSound('tap');
});

document.addEventListener('pointerenter', (event) => {
  if (event.pointerType !== 'mouse' || event.buttons) return;
  if (!(event.target instanceof Element)) return;
  if (event.target.matches('.project-slot')) playHoverSound('tap');
  if (event.target.matches('.minecraft-showcase .section-icons > li')) playHoverSound('select');
}, true);
