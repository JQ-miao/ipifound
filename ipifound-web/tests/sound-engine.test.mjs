import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/sound-engine.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { SoundEngine, getZodiacPitchHz } = await import(
  'data:text/javascript;base64,' + Buffer.from(javascript).toString('base64')
);

function createMockAudioEnv({ initialState = 'running' } = {}) {
  const storage = new Map();
  const createdOscillators = [];
  const createdBuffers = [];
  let resumeCalls = 0;

  class MockAudioParam {
    constructor(value = 0) {
      this.value = value;
      this.events = [];
    }
    setValueAtTime(v, t) {
      this.value = v;
      this.events.push(['set', v, t]);
    }
    linearRampToValueAtTime(v, t) {
      this.value = v;
      this.events.push(['linear', v, t]);
    }
    exponentialRampToValueAtTime(v, t) {
      this.value = v;
      this.events.push(['exp', v, t]);
    }
  }

  class MockNode {
    connect() {}
    disconnect() {}
  }

  class MockAudioContext {
    constructor() {
      this.state = initialState;
      this.sampleRate = 44100;
      this.currentTime = 0;
      this.destination = new MockNode();
    }
    resume() {
      resumeCalls += 1;
      this.state = 'running';
      return Promise.resolve();
    }
    createGain() {
      const node = new MockNode();
      node.gain = new MockAudioParam(1);
      return node;
    }
    createBiquadFilter() {
      const node = new MockNode();
      node.type = 'lowpass';
      node.frequency = new MockAudioParam(1000);
      node.Q = new MockAudioParam(1);
      return node;
    }
    createBuffer(channels, length) {
      const data = new Float32Array(length);
      return {
        getChannelData: () => data,
      };
    }
    createOscillator() {
      const osc = new MockNode();
      osc.type = 'sine';
      osc.frequency = new MockAudioParam(440);
      osc.start = () => {};
      osc.stop = () => {
        if (osc.onended) osc.onended();
      };
      createdOscillators.push(osc);
      return osc;
    }
    createBufferSource() {
      const src = new MockNode();
      src.buffer = null;
      src.start = () => {};
      src.stop = () => {
        if (src.onended) src.onended();
      };
      createdBuffers.push(src);
      return src;
    }
  }

  const prevWindow = globalThis.window;
  globalThis.window = {
    AudioContext: MockAudioContext,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
    },
  };

  return {
    storage,
    createdOscillators,
    createdBuffers,
    get resumeCalls() {
      return resumeCalls;
    },
    restore() {
      if (prevWindow === undefined) delete globalThis.window;
      else globalThis.window = prevWindow;
    },
  };
}

test('zodiac pentatonic scale ascends across all 12 zodiacs and wraps safely', () => {
  const pitches = Array.from({ length: 12 }, (_, i) => getZodiacPitchHz(i));
  for (let i = 1; i < pitches.length; i++) {
    assert.ok(pitches[i] > pitches[i - 1], `pitch ${i} should exceed pitch ${i - 1}`);
  }
  assert.equal(getZodiacPitchHz(12), pitches[0]);
  assert.equal(getZodiacPitchHz(-1), pitches[11]);
});

test('is safe in SSR without window', () => {
  const prevWindow = globalThis.window;
  delete globalThis.window;
  try {
    const engine = new SoundEngine();
    assert.equal(engine.play('click'), false);
    assert.equal(engine.unlock(), false);
  } finally {
    if (prevWindow !== undefined) globalThis.window = prevWindow;
  }
});

test('hover sounds skip when AudioContext is suspended until a user gesture resumes it', () => {
  const env = createMockAudioEnv({ initialState: 'suspended' });
  try {
    const engine = new SoundEngine();
    assert.equal(engine.play('hover'), false);
    assert.equal(engine.play('zodiacHover', { index: 3 }), false);
    assert.equal(env.resumeCalls, 0);
    assert.equal(env.createdOscillators.length, 0);

    // Click gesture resumes AudioContext and plays immediately.
    assert.equal(engine.play('click'), true);
    assert.equal(env.resumeCalls, 1);
    assert.ok(env.createdOscillators.length > 0);

    // Subsequent hover now plays cleanly.
    assert.equal(engine.play('zodiacHover', { index: 5 }), true);
  } finally {
    env.restore();
  }
});

test('toggle, mute, persistence, and subscriptions work correctly', () => {
  const env = createMockAudioEnv({ initialState: 'running' });
  try {
    const engine = new SoundEngine();
    let notifications = 0;
    const unsub = engine.subscribe(() => {
      notifications += 1;
    });

    assert.equal(engine.isEnabled(), true);
    assert.equal(engine.toggle(), false);
    assert.equal(engine.isEnabled(), false);
    assert.equal(notifications, 1);
    assert.equal(env.storage.get('ipifound:sound-enabled'), '0');

    // No sounds play while muted.
    const countBefore = env.createdOscillators.length;
    assert.equal(engine.play('click'), false);
    assert.equal(engine.play('dialogOpen'), false);
    assert.equal(env.createdOscillators.length, countBefore);

    // Fresh engine hydrates muted state from storage.
    const second = new SoundEngine();
    assert.equal(second.hydrateFromStorage(), false);
    assert.equal(second.isEnabled(), false);

    unsub();
  } finally {
    env.restore();
  }
});

test('click sounds still synthesize after an async AudioContext.resume()', async () => {
  const env = createMockAudioEnv({ initialState: 'suspended' });
  const origCtor = globalThis.window.AudioContext;
  globalThis.window.AudioContext = class AsyncResumeAudioContext extends origCtor {
    resume() {
      return Promise.resolve().then(() => {
        this.state = 'running';
      });
    }
  };
  try {
    const engine = new SoundEngine();
    assert.equal(engine.play('dialogOpen'), true);
    assert.equal(env.createdOscillators.length, 0);
    await Promise.resolve();
    await Promise.resolve();
    assert.ok(env.createdOscillators.length >= 2);
  } finally {
    env.restore();
  }
});

test('all named sounds synthesize without throwing when enabled', () => {
  const env = createMockAudioEnv({ initialState: 'running' });
  try {
    const engine = new SoundEngine();
    const allSounds = [
      'hover',
      'click',
      'back',
      'cardHover',
      'hotspotHover',
      'zodiacHover',
      'zodiacSelect',
      'dialogOpen',
      'dialogClose',
      'inputTick',
      'error',
      'tabSwitch',
      'play',
      'pause',
      'searchStart',
      'searchStep',
      'searchReveal',
      'brandChime',
    ];
    for (const name of allSounds) {
      assert.equal(engine.play(name, { index: 4 }), true, `expected ${name} to play`);
    }
    assert.ok(env.createdOscillators.length >= allSounds.length);
  } finally {
    env.restore();
  }
});
