import { playSound, prepareSounds, unlockAudio } from '@/lib/sounds';

prepareSounds();

for (const event of ['pointerdown', 'keydown', 'touchend']) {
  document.addEventListener(event, unlockAudio, { capture: true, passive: true });
}

document.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !(event.target instanceof Element)) return;
  if (event.target.closest('[data-sound="tap"]')) playSound('tap');
});

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const control = event.target.closest('[data-sound]');
  if (control?.getAttribute('data-sound') === 'open') playSound('open');
  if (event.detail === 0 && control?.getAttribute('data-sound') === 'tap') playSound('tap');
});

document.addEventListener('pointerenter', (event) => {
  if (event.pointerType !== 'mouse' || event.buttons) return;
  if (event.target instanceof Element && event.target.matches('.minecraft-showcase .section-icons > li')) {
    playSound('select');
  }
}, true);
