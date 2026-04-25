import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Difficulty } from '@/core/types';
import { services } from '@/core/services';

export interface SettingsState {
  difficulty: Difficulty;
  accessibilityMode: boolean; // disables timers, unlimited hints
  colorblind: boolean;
  reducedMotion: boolean;
  subtitles: boolean;
  textScale: 100 | 110 | 125 | 150;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  voiceoverEnabled: boolean;
  voiceoverVolume: number;
  voiceoverRate: number;
  setDifficulty: (d: Difficulty) => void;
  setAccessibilityMode: (b: boolean) => void;
  setColorblind: (b: boolean) => void;
  setReducedMotion: (b: boolean) => void;
  setSubtitles: (b: boolean) => void;
  setTextScale: (s: SettingsState['textScale']) => void;
  setMasterVolume: (v: number) => void;
  setMusicVolume: (v: number) => void;
  setSfxVolume: (v: number) => void;
  setVoiceoverEnabled: (b: boolean) => void;
  setVoiceoverVolume: (v: number) => void;
  setVoiceoverRate: (v: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  subscribeWithSelector((set) => ({
    difficulty: 'detective',
    accessibilityMode: false,
    colorblind: false,
    reducedMotion: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    subtitles: true,
    textScale: 100,
    masterVolume: 0.8,
    musicVolume: 0.6,
    sfxVolume: 0.8,
    voiceoverEnabled: true,
    voiceoverVolume: 0.9,
    voiceoverRate: 1.0,
    setDifficulty: (d) => set({ difficulty: d }),
    setAccessibilityMode: (b) => set({ accessibilityMode: b }),
    setColorblind: (b) => set({ colorblind: b }),
    setReducedMotion: (b) => set({ reducedMotion: b }),
    setSubtitles: (b) => set({ subtitles: b }),
    setTextScale: (s) => set({ textScale: s }),
    setMasterVolume: (v) => {
      services.audio.setMasterVolume(v);
      set({ masterVolume: v });
    },
    setMusicVolume: (v) => {
      services.audio.setMusicVolume(v);
      set({ musicVolume: v });
    },
    setSfxVolume: (v) => {
      services.audio.setSfxVolume(v);
      set({ sfxVolume: v });
    },
    setVoiceoverEnabled: (b) => set({ voiceoverEnabled: b }),
    setVoiceoverVolume: (v) => set({ voiceoverVolume: v }),
    setVoiceoverRate: (v) => set({ voiceoverRate: v }),
  }))
);
