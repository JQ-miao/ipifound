export type SoundName =
  | "hover"
  | "click"
  | "back"
  | "cardHover"
  | "hotspotHover"
  | "zodiacHover"
  | "zodiacSelect"
  | "dialogOpen"
  | "dialogClose"
  | "inputTick"
  | "error"
  | "tabSwitch"
  | "play"
  | "pause"
  | "searchStart"
  | "searchStep"
  | "searchReveal"
  | "brandChime";

export interface SoundPlayOptions {
  /** Optional item index for musical pitch mapping (e.g. zodiacs, cards). */
  index?: number;
}

const STORAGE_KEY = "ipifound:sound-enabled";
const MASTER_VOLUME = 0.78;

// Warm C-major pentatonic scale from G4 to A6 (12 harmonious notes for the 12 zodiacs).
const ZODIAC_SCALE_HZ = [
  392.0,   // G4
  440.0,   // A4
  523.25,  // C5
  587.33,  // D5
  659.25,  // E5
  783.99,  // G5
  880.0,   // A5
  1046.5,  // C6
  1174.66, // D6
  1318.51, // E6
  1567.98, // G6
  1760.0,  // A6
] as const;

const CARD_SCALE_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5] as const;
const HOTSPOT_SCALE_HZ = [783.99, 880.0, 1046.5, 1174.66, 1318.51] as const;

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as Window & {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export function getZodiacPitchHz(index: number): number {
  const safe = ((Math.trunc(index) % ZODIAC_SCALE_HZ.length) + ZODIAC_SCALE_HZ.length) % ZODIAC_SCALE_HZ.length;
  return ZODIAC_SCALE_HZ[safe];
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterBus: AudioNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private hydrated = false;
  private listeners = new Set<() => void>();
  private lastPlayed = new Map<string, number>();
  private cardStep = 0;
  private hotspotStep = 0;

  isEnabled(): boolean {
    return this.enabled;
  }

  hydrateFromStorage(): boolean {
    if (this.hydrated || typeof window === "undefined") return this.enabled;
    this.hydrated = true;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "0" || saved === "false") {
        this.enabled = false;
        this.emit();
      } else if (saved === "1" || saved === "true") {
        this.enabled = true;
        this.emit();
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes.
    }
    return this.enabled;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private emit() {
    for (const listener of this.listeners) listener();
  }

  setEnabled(next: boolean, { announce = false }: { announce?: boolean } = {}) {
    if (this.enabled === next) return;
    if (!next && announce) {
      this.playToggleOff();
    }
    this.enabled = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      // Ignore storage errors.
    }
    this.emit();
    if (next && announce) {
      this.unlock();
      this.playToggleOn();
    }
  }

  toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next, { announce: true });
    return next;
  }

  /** Unlock / resume the Web Audio context from a user gesture. */
  unlock(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    return ctx.state === "running";
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      const warmth = ctx.createBiquadFilter();
      warmth.type = "lowpass";
      warmth.frequency.value = 6800;
      warmth.Q.value = 0.7;

      const master = ctx.createGain();
      master.gain.value = MASTER_VOLUME;

      if (typeof ctx.createDynamicsCompressor === "function") {
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -10;
        limiter.knee.value = 12;
        limiter.ratio.value = 6;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.08;
        warmth.connect(master);
        master.connect(limiter);
        limiter.connect(ctx.destination);
      } else {
        warmth.connect(master);
        master.connect(ctx.destination);
      }

      this.ctx = ctx;
      this.masterBus = warmth;
      this.noiseBuffer = this.buildNoiseBuffer(ctx);
      return ctx;
    } catch {
      return null;
    }
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * 0.06));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.35));
    }
    return buffer;
  }

  private runWithContext(allowResume: boolean, fn: (ctx: AudioContext) => boolean): boolean {
    if (!this.enabled) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      if (!allowResume) return false;
      const resumePromise = ctx.resume();
      if ((ctx.state as AudioContextState) === "running") {
        return fn(ctx);
      }
      void resumePromise
        .then(() => {
          if (this.enabled && (ctx.state as AudioContextState) === "running") {
            fn(ctx);
          }
        })
        .catch(() => {});
      return true;
    }
    if (ctx.state === "closed") return false;
    return fn(ctx);
  }

  private shouldThrottle(bucket: string, cooldownMs: number): boolean {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const prev = this.lastPlayed.get(bucket) ?? -Infinity;
    if (now - prev < cooldownMs) return true;
    this.lastPlayed.set(bucket, now);
    return false;
  }

  private tone(
    ctx: AudioContext,
    {
      type = "sine",
      startFreq,
      endFreq = startFreq,
      duration,
      gain,
      delay = 0,
      attack = 0.005,
    }: {
      type?: OscillatorType;
      startFreq: number;
      endFreq?: number;
      duration: number;
      gain: number;
      delay?: number;
      attack?: number;
    }
  ) {
    if (!this.masterBus) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + Math.min(attack, duration * 0.45));
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(this.masterBus);

    osc.start(now);
    osc.stop(now + duration + 0.015);
    osc.onended = () => {
      osc.disconnect();
      amp.disconnect();
    };
  }

  private noiseTick(
    ctx: AudioContext,
    {
      freq,
      q = 2.2,
      duration = 0.022,
      gain = 0.03,
      delay = 0,
    }: {
      freq: number;
      q?: number;
      duration?: number;
      gain?: number;
      delay?: number;
    }
  ) {
    if (!this.masterBus || !this.noiseBuffer) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(q, now);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.003);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.masterBus);

    src.start(now);
    src.stop(now + duration + 0.01);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      amp.disconnect();
    };
  }

  private playToggleOn() {
    this.runWithContext(true, (ctx) => {
      this.tone(ctx, { type: "triangle", startFreq: 523.25, endFreq: 587.33, duration: 0.08, gain: 0.20 });
      this.tone(ctx, { type: "sine", startFreq: 783.99, endFreq: 1046.5, duration: 0.15, gain: 0.18, delay: 0.055 });
      return true;
    });
  }

  private playToggleOff() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === "closed") return;
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    this.tone(ctx, { type: "triangle", startFreq: 523.25, endFreq: 349.23, duration: 0.09, gain: 0.16 });
  }

  play(name: SoundName, options: SoundPlayOptions = {}): boolean {
    const isHover =
      name === "hover" ||
      name === "cardHover" ||
      name === "hotspotHover" ||
      name === "zodiacHover";

    // Never queue hover sounds before the first user gesture unlocks AudioContext.
    return this.runWithContext(!isHover, (ctx) => this.synthesize(ctx, name, options));
  }

  private synthesize(ctx: AudioContext, name: SoundName, options: SoundPlayOptions): boolean {
    switch (name) {
      case "hover": {
        if (this.shouldThrottle("hover", 48)) return false;
        const jitter = 0.97 + Math.random() * 0.06;
        this.tone(ctx, {
          type: "sine",
          startFreq: 660 * jitter,
          endFreq: 840 * jitter,
          duration: 0.048,
          gain: 0.125,
          attack: 0.004,
        });
        this.noiseTick(ctx, { freq: 2300, q: 2.5, duration: 0.018, gain: 0.04 });
        return true;
      }

      case "cardHover": {
        if (this.shouldThrottle("cardHover", 42)) return false;
        const idx = options.index ?? this.cardStep++;
        const note = CARD_SCALE_HZ[((idx % CARD_SCALE_HZ.length) + CARD_SCALE_HZ.length) % CARD_SCALE_HZ.length];
        this.tone(ctx, {
          type: "triangle",
          startFreq: note * 0.92,
          endFreq: note,
          duration: 0.078,
          gain: 0.14,
          attack: 0.004,
        });
        this.tone(ctx, {
          type: "sine",
          startFreq: note * 2,
          duration: 0.048,
          gain: 0.042,
          attack: 0.003,
        });
        this.noiseTick(ctx, { freq: 2700, q: 2.0, duration: 0.02, gain: 0.036 });
        return true;
      }

      case "hotspotHover": {
        if (this.shouldThrottle("hotspotHover", 50)) return false;
        const idx = options.index ?? this.hotspotStep++;
        const note = HOTSPOT_SCALE_HZ[((idx % HOTSPOT_SCALE_HZ.length) + HOTSPOT_SCALE_HZ.length) % HOTSPOT_SCALE_HZ.length];
        this.tone(ctx, {
          type: "sine",
          startFreq: note,
          endFreq: note * 1.03,
          duration: 0.12,
          gain: 0.125,
          attack: 0.005,
        });
        this.tone(ctx, {
          type: "sine",
          startFreq: note * 1.498,
          duration: 0.10,
          gain: 0.07,
          delay: 0.022,
          attack: 0.004,
        });
        return true;
      }

      case "zodiacHover": {
        if (this.shouldThrottle("zodiacHover", 32)) return false;
        const freq = getZodiacPitchHz(options.index ?? 0);
        this.tone(ctx, {
          type: "triangle",
          startFreq: freq * 0.88,
          endFreq: freq,
          duration: 0.115,
          gain: 0.155,
          attack: 0.004,
        });
        this.tone(ctx, {
          type: "sine",
          startFreq: freq * 2,
          duration: 0.07,
          gain: 0.04,
          attack: 0.003,
        });
        return true;
      }

      case "zodiacSelect": {
        if (this.shouldThrottle("zodiacSelect", 40)) return false;
        const base = getZodiacPitchHz(options.index ?? 2);
        const root = Math.max(440, Math.min(880, base));
        // Mechanical spotlight switch click + cheerful rising fifth.
        this.noiseTick(ctx, { freq: 1900, q: 2.0, duration: 0.024, gain: 0.10 });
        this.tone(ctx, {
          type: "triangle",
          startFreq: root * 0.94,
          endFreq: root,
          duration: 0.095,
          gain: 0.21,
          attack: 0.004,
        });
        this.tone(ctx, {
          type: "sine",
          startFreq: root * 1.498,
          endFreq: root * 1.52,
          duration: 0.18,
          gain: 0.19,
          delay: 0.05,
          attack: 0.005,
        });
        return true;
      }

      case "click": {
        if (this.shouldThrottle("click", 30)) return false;
        this.noiseTick(ctx, { freq: 1650, q: 1.8, duration: 0.02, gain: 0.095 });
        this.tone(ctx, {
          type: "sine",
          startFreq: 430,
          endFreq: 660,
          duration: 0.064,
          gain: 0.22,
          attack: 0.003,
        });
        return true;
      }

      case "back": {
        if (this.shouldThrottle("back", 40)) return false;
        this.noiseTick(ctx, { freq: 1200, q: 1.6, duration: 0.02, gain: 0.06 });
        this.tone(ctx, {
          type: "triangle",
          startFreq: 587.33,
          endFreq: 440,
          duration: 0.09,
          gain: 0.19,
          attack: 0.004,
        });
        return true;
      }

      case "tabSwitch": {
        if (this.shouldThrottle("tabSwitch", 35)) return false;
        this.noiseTick(ctx, { freq: 1450, q: 1.5, duration: 0.028, gain: 0.10 });
        this.tone(ctx, {
          type: "triangle",
          startFreq: 523.25,
          endFreq: 659.25,
          duration: 0.078,
          gain: 0.19,
          attack: 0.003,
        });
        return true;
      }

      case "dialogOpen": {
        if (this.shouldThrottle("dialogOpen", 60)) return false;
        this.noiseTick(ctx, { freq: 2400, q: 1.8, duration: 0.022, gain: 0.08 });
        this.tone(ctx, {
          type: "triangle",
          startFreq: 523.25,
          endFreq: 587.33,
          duration: 0.085,
          gain: 0.21,
          attack: 0.004,
        });
        this.tone(ctx, {
          type: "sine",
          startFreq: 783.99,
          endFreq: 880,
          duration: 0.16,
          gain: 0.19,
          delay: 0.048,
          attack: 0.005,
        });
        return true;
      }

      case "dialogClose": {
        if (this.shouldThrottle("dialogClose", 60)) return false;
        this.tone(ctx, {
          type: "triangle",
          startFreq: 659.25,
          endFreq: 392.0,
          duration: 0.10,
          gain: 0.175,
          attack: 0.004,
        });
        return true;
      }

      case "inputTick": {
        if (this.shouldThrottle("inputTick", 22)) return false;
        const digit = Math.abs(options.index ?? 0) % 10;
        const freq = 580 + digit * 24;
        this.noiseTick(ctx, { freq: 2600, q: 2.8, duration: 0.014, gain: 0.07 });
        this.tone(ctx, {
          type: "sine",
          startFreq: freq,
          endFreq: freq * 1.08,
          duration: 0.036,
          gain: 0.115,
          attack: 0.002,
        });
        return true;
      }

      case "error": {
        if (this.shouldThrottle("error", 120)) return false;
        this.tone(ctx, {
          type: "triangle",
          startFreq: 240,
          endFreq: 195,
          duration: 0.09,
          gain: 0.21,
          attack: 0.004,
        });
        this.tone(ctx, {
          type: "triangle",
          startFreq: 200,
          endFreq: 160,
          duration: 0.115,
          gain: 0.195,
          delay: 0.095,
          attack: 0.004,
        });
        return true;
      }

      case "play": {
        if (this.shouldThrottle("play", 180)) return false;
        this.noiseTick(ctx, { freq: 1800, q: 2.0, duration: 0.02, gain: 0.075 });
        this.tone(ctx, {
          type: "triangle",
          startFreq: 523.25,
          duration: 0.08,
          gain: 0.19,
          attack: 0.004,
        });
        this.tone(ctx, {
          type: "sine",
          startFreq: 783.99,
          endFreq: 820,
          duration: 0.14,
          gain: 0.18,
          delay: 0.05,
          attack: 0.004,
        });
        return true;
      }

      case "pause": {
        if (this.shouldThrottle("pause", 80)) return false;
        this.tone(ctx, {
          type: "triangle",
          startFreq: 523.25,
          endFreq: 392.0,
          duration: 0.085,
          gain: 0.16,
          attack: 0.004,
        });
        return true;
      }

      case "searchStart": {
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, i) => {
          this.tone(ctx, {
            type: "triangle",
            startFreq: freq,
            duration: 0.14,
            gain: 0.165,
            delay: i * 0.055,
            attack: 0.005,
          });
        });
        return true;
      }

      case "searchStep": {
        this.tone(ctx, {
          type: "sine",
          startFreq: 880,
          duration: 0.10,
          gain: 0.135,
          attack: 0.004,
        });
        this.tone(ctx, {
          type: "sine",
          startFreq: 1046.5,
          duration: 0.13,
          gain: 0.145,
          delay: 0.048,
          attack: 0.004,
        });
        return true;
      }

      case "searchReveal": {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          this.tone(ctx, {
            type: i === notes.length - 1 ? "sine" : "triangle",
            startFreq: freq,
            duration: i === notes.length - 1 ? 0.30 : 0.15,
            gain: i === notes.length - 1 ? 0.20 : 0.165,
            delay: i * 0.048,
            attack: 0.004,
          });
        });
        return true;
      }

      case "brandChime": {
        if (this.shouldThrottle("brandChime", 80)) return false;
        this.tone(ctx, {
          type: "triangle",
          startFreq: 659.25,
          duration: 0.09,
          gain: 0.18,
          attack: 0.004,
        });
        this.tone(ctx, {
          type: "sine",
          startFreq: 987.77,
          endFreq: 1046.5,
          duration: 0.17,
          gain: 0.17,
          delay: 0.06,
          attack: 0.004,
        });
        return true;
      }
    }
  }
}

export const soundEngine = new SoundEngine();

export function playSound(name: SoundName, options?: SoundPlayOptions): boolean {
  return soundEngine.play(name, options);
}
