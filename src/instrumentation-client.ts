import { bind, setTheme, unlock } from '@anaarsonist/ruido';
import { plastic } from '@anaarsonist/ruido/themes/plastic';

import { playHover } from '@/lib/sounds';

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

document.addEventListener('pointerenter', (event) => {
  if (event.pointerType !== 'mouse' || event.buttons) return;
  if (event.target instanceof Element && event.target.matches('.minecraft-showcase .section-icons > li')) {
    playHover();
  }
}, true);
