import { bind, play, setTheme, unlock } from '@anaarsonist/ruido';
import { plastic } from '@anaarsonist/ruido/themes/plastic';

setTheme(plastic);
bind();

const preparation = new AbortController();

async function prepareAudio() {
  if (await unlock()) preparation.abort();
}

for (const event of ['pointerdown', 'keydown', 'touchend']) {
  document.addEventListener(event, prepareAudio, {
    capture: true,
    passive: true,
    signal: preparation.signal,
  });
}

let hovered: Element | null = null;
let lastHover = -Infinity;

// Layout shifts can fire pointerover even when the mouse is stationary.
document.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;

  const control = event.target.closest('[data-ruido], button:enabled');
  if (control === hovered) return;
  hovered = control;
  if (!control || event.buttons || event.timeStamp - lastHover < 60) return;

  lastHover = event.timeStamp;
  play('select', { emphasis: 'subtle', volume: 0.35, pitch: 3 });
});

document.documentElement.addEventListener('pointerleave', () => {
  hovered = null;
});
