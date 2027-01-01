import { renderToBuffer, type CueName } from '@anaarsonist/ruido';
import { plastic } from '@anaarsonist/ruido/themes/plastic';

const cues = ['tap', 'open', 'close', 'toggle', 'error', 'select'] as const satisfies readonly CueName[];
type Sound = typeof cues[number];

const buffers = new Map<Sound, AudioBuffer>();
let context: AudioContext | undefined;

export function prepareSounds() {
  for (const cue of cues) {
    const options = cue === 'select'
      ? { emphasis: 'subtle' as const, volume: 0.35, pitch: 3 }
      : {};
    void renderToBuffer(cue, { theme: plastic, ...options })
      .then(buffer => buffers.set(cue, buffer))
      .catch(() => undefined);
  }
}

export function unlockAudio() {
  if (!window.AudioContext) return;
  context ??= new AudioContext({ latencyHint: 'interactive' });
  if (context.state !== 'running') void context.resume().catch(() => undefined);
}

export function playSound(cue: Sound) {
  if (!context) unlockAudio();
  const buffer = buffers.get(cue);
  if (!buffer || !context) return;
  if (context.state !== 'running') {
    const started = performance.now();
    void context.resume().then(() => {
      if (context?.state === 'running' && performance.now() - started < 200) playSound(cue);
    }).catch(() => undefined);
    return;
  }

  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
}
