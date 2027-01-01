import type { CueName } from '@anaarsonist/ruido';

import { getSoundEnabled, subscribePreferences } from '@/lib/preferences';

const cues = ['tap', 'select', 'open', 'toggle', 'success', 'error'] as const satisfies readonly CueName[];
type Sound = typeof cues[number];

const maxDelay = 200;
const maxVoices = 8;
const selectInterval = 60;
const interactionGain = 0.6;
const buffers = new Map<Sound, AudioBuffer>();
const pendingBuffers = new Map<Sound, Promise<AudioBuffer | undefined>>();
const voices = new Set<AudioBufferSourceNode>();
let renderer: Promise<{
  renderToBuffer: typeof import('@anaarsonist/ruido').renderToBuffer;
  plastic: typeof import('@anaarsonist/ruido/themes/plastic').plastic;
}> | undefined;
let context: AudioContext | undefined;
let resume: Promise<boolean> | undefined;
let initialized = false;
let warmupIndex = 0;
let warming = false;
let preferenceVersion = 0;
let hoverVersion = 0;
let lastSelect = -Infinity;

function loadRenderer() {
  renderer ??= Promise.all([
    import('@anaarsonist/ruido'),
    import('@anaarsonist/ruido/themes/plastic'),
  ]).then(([{ renderToBuffer }, { plastic }]) => ({ renderToBuffer, plastic })).catch(error => {
    renderer = undefined;
    throw error;
  });
  return renderer;
}

function loadBuffer(cue: Sound) {
  const cached = buffers.get(cue);
  if (cached) return Promise.resolve(cached);
  const pending = pendingBuffers.get(cue);
  if (pending) return pending;

  const options = cue === 'select'
    ? { emphasis: 'subtle' as const, volume: 0.35, pitch: 3 }
    : cue === 'success' || cue === 'error'
      ? { volume: 0.3 }
      : {};
  const loading = loadRenderer()
    .then(({ renderToBuffer, plastic }) => renderToBuffer(cue, { theme: plastic, ...options }))
    .then(buffer => {
      if (cue !== 'success' && cue !== 'error') {
        const gain = cue === 'select' ? 1.2 : interactionGain;
        for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
          const samples = buffer.getChannelData(channel);
          for (let i = 0; i < samples.length; i++) {
            samples[i] *= gain;
          }
        }
      }
      buffers.set(cue, buffer);
      return buffer;
    })
    .catch(() => undefined)
    .finally(() => pendingBuffers.delete(cue));
  pendingBuffers.set(cue, loading);
  return loading;
}

function scheduleWarmup() {
  if (warming || warmupIndex === cues.length || !getSoundEnabled() || !window.AudioContext || !window.OfflineAudioContext) return;
  warming = true;
  const warm = () => {
    if (!getSoundEnabled()) {
      warming = false;
      return;
    }
    // Synthesize at most one cue per idle turn instead of blocking page startup.
    void loadBuffer(cues[warmupIndex++]).finally(() => {
      warming = false;
      scheduleWarmup();
    });
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(warm, { timeout: 1000 });
  } else {
    window.setTimeout(warm, 50);
  }
}

function stopVoice(source: AudioBufferSourceNode) {
  voices.delete(source);
  source.onended = null;
  try {
    source.stop();
  } catch {
    // The voice may have already ended.
  }
  source.disconnect();
}

export function prepareSounds() {
  if (initialized) return;
  initialized = true;
  let enabled = getSoundEnabled();
  subscribePreferences(() => {
    const next = getSoundEnabled();
    if (enabled === next) return;
    enabled = next;
    preferenceVersion++;
    for (const voice of voices) stopVoice(voice);
    if (enabled) scheduleWarmup();
  });
  scheduleWarmup();
}

function resumeAudio(audio: AudioContext) {
  if (audio.state === 'running') return Promise.resolve(true);
  if (resume) return resume;

  // Autoplay restrictions or an interrupted audio session can leave resume pending.
  let timeout: ReturnType<typeof setTimeout>;
  const attempt = Promise.race([
    audio.resume().then(() => audio.state === 'running', () => false),
    new Promise<boolean>(resolve => { timeout = setTimeout(() => resolve(false), maxDelay); }),
  ]).finally(() => {
    clearTimeout(timeout);
    if (resume === attempt) resume = undefined;
  });
  resume = attempt;
  return attempt;
}

function getAudioContext(allowMuted = false) {
  if ((!allowMuted && !getSoundEnabled()) || !window.AudioContext || !window.OfflineAudioContext) return;
  if (!context || context.state === 'closed') {
    for (const voice of voices) stopVoice(voice);
    try {
      context = new AudioContext({ latencyHint: 'interactive' });
      resume = undefined;
    } catch {
      return;
    }
  }
  return context;
}

export function unlockAudio(allowMuted = false) {
  hoverVersion++;
  const audio = getAudioContext(allowMuted);
  if (audio) void resumeAudio(audio);
}

function startVoice(audio: AudioContext, cue: Sound, buffer: AudioBuffer) {
  if (cue === 'select' && voices.size >= maxVoices) return;
  if (voices.size >= maxVoices) {
    const oldest = voices.values().next().value;
    if (oldest) stopVoice(oldest);
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.onended = () => {
    voices.delete(source);
    source.disconnect();
  };
  try {
    source.start();
    voices.add(source);
  } catch {
    source.disconnect();
  }
}

export function playHoverSound() {
  const cue = 'select';
  const started = performance.now();
  if (started - lastSelect < selectInterval) return;
  const fresh = !context || context.state === 'closed';
  const audio = getAudioContext();
  if (!audio) return;
  const hover = ++hoverVersion;
  const play = (buffer: AudioBuffer) => {
    lastSelect = performance.now();
    startVoice(audio, cue, buffer);
  };
  const buffer = buffers.get(cue);
  if (buffer && audio.state === 'running') {
    play(buffer);
    return;
  }

  // Try autoplay once. Keep gesture-driven resume independent of a blocked hover.
  if (!fresh && audio.state !== 'running') return;
  const version = preferenceVersion;
  const ready = audio.state === 'running' ? undefined : audio.resume();
  void Promise.all([loadBuffer(cue), ready]).then(([loaded]) => {
    if (!loaded || hover !== hoverVersion || audio !== context || audio.state !== 'running') return;
    if (version !== preferenceVersion || !getSoundEnabled() || performance.now() - started > maxDelay) return;
    play(loaded);
  }, () => {});
}

export function playSound(cue: Exclude<Sound, 'select'>, allowMuted = false) {
  if (!allowMuted && !getSoundEnabled()) return;
  const started = performance.now();
  const version = preferenceVersion;

  if (!context || context.state === 'closed') unlockAudio(allowMuted);
  const audio = context;
  if (!audio || audio.state === 'closed') return;
  const buffer = buffers.get(cue);
  if (buffer && audio.state === 'running') {
    startVoice(audio, cue, buffer);
    return;
  }

  void Promise.all([loadBuffer(cue), resumeAudio(audio)]).then(([loaded, running]) => {
    if (!loaded || !running || audio !== context || audio.state !== 'running') return;
    if (version !== preferenceVersion || (!allowMuted && !getSoundEnabled()) || performance.now() - started > maxDelay) return;
    startVoice(audio, cue, loaded);
  });
}
