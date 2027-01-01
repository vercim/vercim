import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

function compile(path) {
  return ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 },
  }).outputText;
}

const soundCode = compile('../src/lib/sounds.ts');
const flush = () => new Promise(resolve => setImmediate(resolve));

function setup({ enabled = true, suspended = false, autoRender = true } = {}) {
  const listeners = new Set();
  const idle = [];
  const renders = [];
  const contexts = [];
  const sources = [];
  const imports = [];
  let now = 0;

  class AudioContext {
    state = suspended ? 'suspended' : 'running';
    resumeCalls = 0;
    destination = {};

    constructor() { contexts.push(this); }

    resume() {
      this.resumeCalls++;
      return new Promise(resolve => {
        this.finishResume = () => {
          this.state = 'running';
          resolve();
        };
      });
    }

    createBufferSource() {
      return {
        connect() {},
        disconnect() { this.disconnected = true; },
        start() { sources.push(this); },
        stop() { this.stopped = true; },
      };
    }
  }

  const modules = {
    '@/lib/preferences': {
      getSoundEnabled: () => enabled,
      subscribePreferences: listener => listeners.add(listener),
    },
    '@anaarsonist/ruido': {
      renderToBuffer: (cue, options) => new Promise(resolve => {
        renders.push({ cue, options, finish: () => resolve({ cue }) });
        if (autoRender) renders.at(-1).finish();
      }),
    },
    '@anaarsonist/ruido/themes/plastic': { plastic: 'plastic' },
  };
  const exports = {};
  runInNewContext(soundCode, {
    exports,
    require: name => {
      imports.push(name);
      assert.ok(name in modules, name);
      return modules[name];
    },
    window: { AudioContext, OfflineAudioContext: class {}, requestIdleCallback: callback => idle.push(callback) },
    AudioContext,
    performance: { now: () => now },
    setTimeout,
    clearTimeout,
  });
  return {
    ...exports, idle, renders, contexts, sources, imports, listeners,
    advance: ms => { now += ms; },
    setEnabled: value => {
      enabled = value;
      for (const listener of listeners) listener();
    },
    async warm() {
      while (idle.length) {
        idle.shift()();
        await flush();
      }
    },
  };
}

test('loads the synthesizer in idle time, once, and warms cues sequentially', async () => {
  const sound = setup();
  sound.prepareSounds();
  sound.prepareSounds();
  assert.equal(sound.listeners.size, 1);
  assert.equal(sound.imports.length, 1);
  assert.equal(sound.renders.length, 0);
  assert.equal(sound.idle.length, 1);
  sound.idle.shift()();
  await flush();
  assert.deepEqual(sound.renders.map(render => render.cue), ['tap']);
  await sound.warm();
  assert.deepEqual(sound.renders.map(render => render.cue), ['tap', 'select', 'open', 'toggle', 'success', 'error']);
  assert.equal(sound.contexts.length, 0);
  assert.equal(sound.renders.find(render => render.cue === 'success').options.volume, 0.3);
});

test('starts no synthesis or audio context when sound is disabled', async () => {
  const sound = setup({ enabled: false });
  sound.prepareSounds();
  sound.unlockAudio();
  sound.playSound('tap');
  await flush();
  assert.equal(sound.idle.length, 0);
  assert.equal(sound.imports.length, 1);
  assert.equal(sound.contexts.length, 0);
  sound.playSound('error', true);
  await flush();
  assert.equal(sound.sources.length, 1);
  assert.equal(sound.sources[0].buffer.cue, 'error');
});

test('early clicks and warmup share an in-flight buffer and cached playback is synchronous', async () => {
  const sound = setup({ autoRender: false });
  sound.prepareSounds();
  sound.unlockAudio();
  sound.playSound('tap');
  sound.idle.shift()();
  await flush();
  assert.equal(sound.renders.length, 1);
  assert.equal(sound.sources.length, 0);
  sound.renders[0].finish();
  await flush();
  assert.equal(sound.sources.length, 1);
  sound.playSound('tap');
  assert.equal(sound.sources.length, 2);
  assert.equal(sound.renders.length, 1);
});

test('drops stale sounds and cancels pending and active voices when the preference changes', async () => {
  const sound = setup({ autoRender: false });
  sound.prepareSounds();
  sound.playSound('tap');
  await flush();
  sound.advance(201);
  sound.renders[0].finish();
  await flush();
  assert.equal(sound.sources.length, 0);
  sound.playSound('tap');
  sound.playSound('open');
  await flush();
  sound.setEnabled(false);
  sound.setEnabled(true);
  sound.renders[1].finish();
  await flush();
  assert.equal(sound.sources.length, 1);
  assert.equal(sound.sources[0].stopped, true);
  assert.equal(sound.sources[0].disconnected, true);
});

test('does not unlock on hover and limits hover frequency and overlapping voices', async () => {
  const sound = setup();
  sound.prepareSounds();
  await sound.warm();
  sound.playSound('select');
  assert.equal(sound.contexts.length, 0);
  sound.unlockAudio();
  sound.playSound('select');
  sound.playSound('select');
  assert.equal(sound.sources.length, 1);
  sound.advance(60);
  sound.playSound('select');
  assert.equal(sound.sources.length, 2);
  for (let i = 0; i < 10; i++) sound.playSound('tap');
  assert.equal(sound.sources.filter(source => !source.stopped).length, 8);
  sound.sources.at(-1).onended();
  assert.equal(sound.sources.at(-1).disconnected, true);
});

test('shares a resume attempt and retries a closed audio context', async () => {
  const sound = setup({ suspended: true });
  sound.prepareSounds();
  await sound.warm();
  sound.unlockAudio();
  sound.playSound('tap');
  sound.unlockAudio();
  assert.equal(sound.contexts[0].resumeCalls, 1);
  sound.contexts[0].finishResume();
  await flush();
  assert.equal(sound.sources.length, 1);
  sound.contexts[0].state = 'closed';
  sound.unlockAudio();
  sound.playSound('tap');
  sound.contexts[1].finishResume();
  await flush();
  assert.equal(sound.sources.length, 2);
  assert.equal(sound.sources[0].stopped, true);
});

test('does not replay a cue after audio resume times out', async () => {
  const sound = setup({ suspended: true });
  sound.playSound('tap');
  const audio = sound.contexts[0];
  await new Promise(resolve => setTimeout(resolve, 210));
  audio.finishResume();
  await flush();
  assert.equal(sound.sources.length, 0);
  sound.playSound('tap');
  assert.equal(sound.sources.length, 1);
});

function setupEvents() {
  const handlers = new Map();
  const calls = [];
  class Element {
    closest() { return this; }
    getAttribute() { return 'tap'; }
  }
  class PointerEvent {
    constructor(pointerType, detail = 1) {
      Object.assign(this, { pointerType, detail, button: 0, isTrusted: true, target: new Element() });
    }
  }
  class KeyboardEvent {}
  const document = {
    addEventListener(type, handler) {
      if (!handlers.has(type)) handlers.set(type, []);
      handlers.get(type).push(handler);
    },
  };
  runInNewContext(compile('../src/instrumentation-client.ts'), {
    exports: {}, document, PointerEvent, KeyboardEvent, Element,
    require: name => name === '@/lib/preferences'
      ? { initializePreferences() {} }
      : { prepareSounds() {}, unlockAudio: () => calls.push('unlock'), playSound: cue => calls.push(cue) },
  });
  return {
    calls,
    dispatch(type, event) {
      for (const handler of handlers.get(type) ?? []) handler(event);
    },
    pointer: type => new PointerEvent(type),
    click: detail => ({ detail, isTrusted: true, target: new Element() }),
  };
}

test('plays a mouse tap once even if the click is a legacy MouseEvent', () => {
  const events = setupEvents();
  events.dispatch('pointerdown', events.pointer('mouse'));
  events.dispatch('pointerup', events.pointer('mouse'));
  events.dispatch('click', events.click(1));
  assert.deepEqual(events.calls, ['unlock', 'tap', 'unlock']);
});

test('unlocks on touch or pen release and plays once on activation', () => {
  for (const pointerType of ['touch', 'pen']) {
    const events = setupEvents();
    events.dispatch('pointerdown', events.pointer(pointerType));
    assert.deepEqual(events.calls, []);
    events.dispatch('pointerup', events.pointer(pointerType));
    events.dispatch('click', events.click(1));
    assert.deepEqual(events.calls, ['unlock', 'unlock', 'tap']);
  }
});

test('plays keyboard-generated clicks after mouse interactions', () => {
  const events = setupEvents();
  events.dispatch('pointerdown', events.pointer('mouse'));
  events.dispatch('click', events.click(0));
  assert.deepEqual(events.calls, ['unlock', 'tap', 'unlock', 'tap']);
});
