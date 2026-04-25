import { Howl, Howler } from 'howler';

/**
 * Audio port. Howler is one impl; tests use NullAudioService.
 * Single Responsibility: play/stop sounds. Volume + ducking only.
 */
export interface IAudioService {
  preload(id: string, src: string[], opts?: { loop?: boolean; volume?: number; sprite?: Record<string, [number, number]> }): void;
  play(id: string, sprite?: string): number | undefined;
  stop(id: string): void;
  setMasterVolume(v: number): void;
  setMusicVolume(v: number): void;
  setSfxVolume(v: number): void;
  resumeContext(): void;
  duckMusic(to: number, durationMs?: number): void;
}

export class HowlerAudioService implements IAudioService {
  private sounds = new Map<string, Howl>();
  private musicIds = new Set<string>();
  private sfxVolume = 0.8;
  private musicVolume = 0.6;

  preload(
    id: string,
    src: string[],
    opts: { loop?: boolean; volume?: number; sprite?: Record<string, [number, number]>; isMusic?: boolean } = {}
  ): void {
    if (this.sounds.has(id)) return;
    const howl = new Howl({
      src,
      loop: !!opts.loop,
      volume: opts.volume ?? (opts.isMusic ? this.musicVolume : this.sfxVolume),
      sprite: opts.sprite,
      preload: true,
      html5: !!opts.isMusic, // stream long files
    });
    this.sounds.set(id, howl);
    if (opts.isMusic) this.musicIds.add(id);
  }

  play(id: string, sprite?: string): number | undefined {
    const s = this.sounds.get(id);
    if (!s) return undefined;
    return sprite ? s.play(sprite) : s.play();
  }

  stop(id: string): void {
    this.sounds.get(id)?.stop();
  }

  setMasterVolume(v: number): void {
    Howler.volume(clamp01(v));
  }

  setMusicVolume(v: number): void {
    this.musicVolume = clamp01(v);
    for (const id of this.musicIds) this.sounds.get(id)?.volume(this.musicVolume);
  }

  setSfxVolume(v: number): void {
    this.sfxVolume = clamp01(v);
    for (const [id, s] of this.sounds) if (!this.musicIds.has(id)) s.volume(this.sfxVolume);
  }

  resumeContext(): void {
    const ctx = Howler.ctx;
    if (ctx && ctx.state === 'suspended') void ctx.resume();
  }

  duckMusic(to: number, durationMs = 400): void {
    for (const id of this.musicIds) {
      const s = this.sounds.get(id);
      if (s) s.fade(s.volume(), clamp01(to), durationMs);
    }
  }
}

export class NullAudioService implements IAudioService {
  preload(): void {}
  play(): number | undefined { return undefined; }
  stop(): void {}
  setMasterVolume(): void {}
  setMusicVolume(): void {}
  setSfxVolume(): void {}
  resumeContext(): void {}
  duckMusic(): void {}
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}
