import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { AmbientSound, NarratorVoice } from '../types/game';

/**
 * 100% offline synthesized ambient noise engine (Web Audio API) +
 * Studio-quality bundled Hungarian neural MP3 narrator playback (Tamás & Noémi),
 * with native/browser TTS fallback if an audio file is ever unavailable.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private crackleTimer: number | null = null;
  private currentMode: AmbientSound = 'off';

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.25;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        Math.max(0, Math.min(1, vol)) * 0.45,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public stopAmbient() {
    this.currentMode = 'off';
    if (this.crackleTimer !== null) {
      window.clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    this.activeNodes = [];
  }

  public startAmbient(mode: AmbientSound, volume = 0.5) {
    this.stopAmbient();
    if (mode === 'off') return;
    this.currentMode = mode;

    const ctx = this.ensureContext();
    this.setVolume(volume);

    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    if (mode === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.65;
    } else if (mode === 'fireplace') {
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      this.crackleTimer = window.setInterval(() => {
        if (this.currentMode !== 'fireplace' || !this.ctx || !this.masterGain) return;
        if (Math.random() > 0.45) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 1200 + Math.random() * 2800;
        const now = this.ctx.currentTime;
        g.gain.setValueAtTime(0.16 * Math.random(), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.04);
      }, 170);
    } else {
      filter.type = 'bandpass';
      filter.frequency.value = 460;
      filter.Q.value = 1.4;
    }

    src.connect(filter);
    filter.connect(this.masterGain!);
    src.start();
    this.activeNodes.push(src, filter);
  }

  public playTone(freq = 523.25, durationSec = 0.25, type: OscillatorType = 'sine') {
    const ctx = this.ensureContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const now = ctx.currentTime;
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playGong() {
    this.playTone(196, 1.3, 'triangle');
    setTimeout(() => this.playTone(293.66, 1.1, 'sine'), 60);
    setTimeout(() => this.playTone(392, 0.9, 'sine'), 120);
  }
}

export const audioEngine = new AmbientAudioEngine();

// ==================== BUNDLED NEURAL MP3 NARRATOR PLAYER ====================
let currentAudioEl: HTMLAudioElement | null = null;
let speechCancelToken = 0;

const VOICE_STORAGE_KEY = 'aq_narrator_voice_v1';

export function getSavedNarratorVoice(): NarratorVoice {
  try {
    const v = localStorage.getItem(VOICE_STORAGE_KEY);
    if (v === 'noemi' || v === 'tamas') return v;
  } catch {
    // ignore
  }
  return 'tamas';
}

export function saveNarratorVoice(voice: NarratorVoice) {
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, voice);
  } catch {
    // ignore
  }
}

function playSingleMp3(url: string, rate: number, token: number): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    if (speechCancelToken !== token) {
      resolve(false);
      return;
    }
    const audio = new Audio(url);
    audio.playbackRate = rate;
    currentAudioEl = audio;

    const cleanup = () => {
      if (currentAudioEl === audio) currentAudioEl = null;
    };

    audio.onended = () => {
      cleanup();
      resolve(true);
    };
    audio.onerror = () => {
      cleanup();
      resolve(false);
    };
    audio.play().catch(() => {
      cleanup();
      resolve(false);
    });
  });
}

/**
 * Plays a sequence of bundled offline neural Hungarian MP3 clips cleanly.
 * Falls back to native/browser TTS only if MP3 playback fails.
 */
export async function playNarrationClips(
  clips: string[],
  fallbackText: string,
  options?: { voice?: NarratorVoice; rate?: number }
): Promise<void> {
  await stopSpeaking();
  const token = ++speechCancelToken;
  const voice = options?.voice ?? getSavedNarratorVoice();
  const rate = options?.rate ?? 1.0;

  let allOk = clips.length > 0;
  for (let i = 0; i < clips.length; i++) {
    if (speechCancelToken !== token) return;
    const ok = await playSingleMp3(`./audio/${voice}/${clips[i]}.mp3`, rate, token);
    if (!ok) {
      allOk = false;
      break;
    }
    // Natural phrasing micro-pause between modular exception clauses
    if (i < clips.length - 1 && speechCancelToken === token) {
      await new Promise((r) => setTimeout(r, 95));
    }
  }

  if (!allOk && speechCancelToken === token) {
    await speakFallbackTTS(fallbackText, rate);
  }
}

async function speakFallbackTTS(text: string, rate = 0.95): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.speak({
        text,
        lang: 'hu-HU',
        rate,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
      });
      return;
    } catch {
      // ignore
    }
  }
  return new Promise<void>((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'hu-HU';
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const huVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hu'));
      if (huVoice) utter.voice = huVoice;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    } catch {
      resolve();
    }
  });
}

export async function stopSpeaking(): Promise<void> {
  speechCancelToken++;
  if (currentAudioEl) {
    try {
      currentAudioEl.pause();
      currentAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudioEl = null;
  }
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.stop();
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}
