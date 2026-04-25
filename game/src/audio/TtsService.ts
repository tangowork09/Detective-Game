/**
 * Web Speech API wrapper — free browser-native voice-over. Each character
 * gets a deterministic voice + pitch + rate so the cast sounds distinct.
 * Zero API keys, zero cost, runs on-device. Optional; gracefully no-ops if
 * the browser lacks SpeechSynthesis (Safari iOS in lockdown, etc.).
 */

import type { CharacterId } from '@/core/types';

export interface ITtsService {
  available(): boolean;
  speak(speaker: CharacterId | 'adrian' | 'narrator', text: string): void;
  stop(): void;
  setEnabled(b: boolean): void;
  setMasterVolume(v: number): void;
  setRate(v: number): void;
  isEnabled(): boolean;
}

interface VoiceProfile {
  voiceMatch: (v: SpeechSynthesisVoice) => number; // higher = better fit
  pitch: number;  // 0..2 (default 1)
  rate: number;   // 0.1..10 (default 1)
  volume?: number;
}

const PROFILES: Record<string, VoiceProfile> = {
  narrator: {
    voiceMatch: (v) => score(v, ['daniel', 'oliver', 'arthur', 'rishi', 'reed', 'aaron', 'fred'], ['en-gb', 'en-au', 'en-us']),
    pitch: 0.85,
    rate: 0.92,
  },
  adrian: {
    voiceMatch: (v) => score(v, ['daniel', 'fred', 'aaron', 'tom', 'alex'], ['en-us', 'en-gb']),
    pitch: 0.78,
    rate: 0.96,
  },
  clara: {
    voiceMatch: (v) => score(v, ['samantha', 'karen', 'moira', 'tessa', 'allison', 'ava'], ['en-us', 'en-gb', 'en-au']),
    pitch: 1.12,
    rate: 1.0,
  },
  vivian: {
    voiceMatch: (v) => score(v, ['kate', 'fiona', 'serena', 'moira', 'tessa'], ['en-gb', 'en-us']),
    pitch: 0.95,
    rate: 0.92,
  },
  pike: {
    voiceMatch: (v) => score(v, ['kate', 'fiona', 'moira', 'tessa', 'serena'], ['en-gb', 'en-us']),
    pitch: 1.05,
    rate: 0.86,
  },
  mayor: {
    voiceMatch: (v) => score(v, ['daniel', 'oliver', 'arthur', 'reed', 'fred'], ['en-gb', 'en-us']),
    pitch: 0.82,
    rate: 0.94,
  },
  reed: {
    voiceMatch: (v) => score(v, ['fred', 'aaron', 'tom', 'alex', 'daniel'], ['en-us']),
    pitch: 0.9,
    rate: 1.04,
  },
  fox: {
    voiceMatch: (v) => score(v, ['junior', 'rocko', 'bahh', 'ralph', 'samantha', 'kathy'], ['en-us', 'en-gb']),
    pitch: 1.5,
    rate: 1.15,
  },
  curator: {
    voiceMatch: (v) => score(v, ['whisper', 'cellos', 'organ', 'fred', 'daniel'], ['en-us', 'en-gb']),
    pitch: 0.55,
    rate: 0.82,
  },
};

function score(v: SpeechSynthesisVoice, names: string[], langs: string[]): number {
  const n = v.name.toLowerCase();
  const l = v.lang.toLowerCase();
  let s = 0;
  for (let i = 0; i < names.length; i++) if (n.includes(names[i]!)) s += 100 - i * 10;
  for (let i = 0; i < langs.length; i++) if (l.startsWith(langs[i]!)) s += 50 - i * 10;
  if (n.includes('google')) s += 5;
  if (n.includes('microsoft')) s += 5;
  return s;
}

class TtsServiceImpl implements ITtsService {
  private voices: SpeechSynthesisVoice[] = [];
  private cache = new Map<string, SpeechSynthesisVoice | null>();
  private enabled = true;
  private masterVolume = 0.9;
  private rateScale = 1.0;
  constructor() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => {
      this.voices = window.speechSynthesis.getVoices();
      this.cache.clear();
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
  }

  available(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  isEnabled(): boolean {
    return this.enabled && this.available();
  }

  setEnabled(b: boolean): void {
    this.enabled = b;
    if (!b) this.stop();
  }

  setMasterVolume(v: number): void {
    this.masterVolume = Math.max(0, Math.min(1, v));
  }

  setRate(v: number): void {
    this.rateScale = Math.max(0.5, Math.min(2, v));
  }

  speak(speaker: string, text: string): void {
    if (!this.isEnabled()) return;
    const profile = PROFILES[speaker] ?? PROFILES['narrator']!;
    const u = new SpeechSynthesisUtterance(text);
    u.voice = this.pickVoice(speaker, profile);
    u.pitch = profile.pitch;
    u.rate = profile.rate * this.rateScale;
    u.volume = (profile.volume ?? 1) * this.masterVolume;
    this.stop();
    try {
      window.speechSynthesis.speak(u);
    } catch {
      /* lockdown / unsupported — silent */
    }
  }

  stop(): void {
    if (!this.available()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* */
    }
  }

  private pickVoice(speaker: string, profile: VoiceProfile): SpeechSynthesisVoice | null {
    const cached = this.cache.get(speaker);
    if (cached !== undefined) return cached;
    if (this.voices.length === 0) return null;
    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -1;
    for (const v of this.voices) {
      const s = profile.voiceMatch(v);
      if (s > bestScore) {
        bestScore = s;
        best = v;
      }
    }
    if (!best) {
      best = this.voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? this.voices[0] ?? null;
    }
    this.cache.set(speaker, best);
    return best;
  }
}

export const TtsService: ITtsService = new TtsServiceImpl();
