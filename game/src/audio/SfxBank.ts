/**
 * Procedural sound effects synthesized at runtime via Web Audio API.
 * Zero binary assets — runs in the browser for free. Each sound is a tiny
 * scheduled envelope on an oscillator + filter graph, tuned for noir feel.
 */

type SfxId =
  | 'clue_found'        // pen scratch + soft chime — "added to notebook"
  | 'item_added'        // brief paper rustle
  | 'item_combine'      // mechanical click + harmonic shimmer
  | 'corkboard_thwip'   // string tightens — short pluck
  | 'corkboard_correct' // satisfying low chord
  | 'corkboard_wrong'   // muted clack
  | 'puzzle_solve'      // ascending two-note triumph
  | 'puzzle_fail'       // descending minor third
  | 'lighter_click'     // dry tick (Adrian's lighter)
  | 'page_turn'
  | 'door_creak'
  | 'rain_loop_pulse'
  | 'foghorn'
  | 'phone_ring'
  | 'ui_hover'
  | 'ui_click'
  | 'pause'
  | 'unpause'
  | 'resolve_lost'
  | 'cigarette_drag';

class SfxBankImpl {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private volume = 0.7;
  private muted = false;

  private ensure(): boolean {
    if (typeof window === 'undefined') return false;
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        this.master.connect(this.ctx.destination);
      } catch {
        return false;
      }
    }
    if (this.ctx?.state === 'suspended') void this.ctx.resume();
    return true;
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : this.volume;
  }

  play(id: SfxId): void {
    if (!this.ensure() || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const out = this.master;
    const t = ctx.currentTime;
    switch (id) {
      case 'clue_found':       this.scratchAndChime(ctx, out, t); break;
      case 'item_added':       this.paperRustle(ctx, out, t); break;
      case 'item_combine':     this.combineShimmer(ctx, out, t); break;
      case 'corkboard_thwip':  this.pluck(ctx, out, t, 220, 0.18); break;
      case 'corkboard_correct':this.lowChord(ctx, out, t); break;
      case 'corkboard_wrong':  this.muteClack(ctx, out, t); break;
      case 'puzzle_solve':     this.solveStinger(ctx, out, t); break;
      case 'puzzle_fail':      this.failStinger(ctx, out, t); break;
      case 'lighter_click':    this.click(ctx, out, t, 1800, 0.04); break;
      case 'page_turn':        this.pageTurn(ctx, out, t); break;
      case 'door_creak':       this.creak(ctx, out, t); break;
      case 'rain_loop_pulse':  this.rainPulse(ctx, out, t); break;
      case 'foghorn':          this.foghorn(ctx, out, t); break;
      case 'phone_ring':       this.phoneRing(ctx, out, t); break;
      case 'ui_hover':         this.click(ctx, out, t, 1200, 0.02); break;
      case 'ui_click':         this.click(ctx, out, t, 700, 0.05); break;
      case 'pause':            this.tone(ctx, out, t, 320, 0.18, 'sine', 0.15); break;
      case 'unpause':          this.tone(ctx, out, t, 480, 0.18, 'sine', 0.15); break;
      case 'resolve_lost':     this.failStinger(ctx, out, t, 0.6); break;
      case 'cigarette_drag':   this.cigaretteDrag(ctx, out, t); break;
    }
  }

  // ---- voice helpers ----

  private envelope(node: GainNode, t: number, attack: number, decay: number, peak: number): void {
    node.gain.setValueAtTime(0, t);
    node.gain.linearRampToValueAtTime(peak, t + attack);
    node.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private tone(
    ctx: AudioContext,
    out: AudioNode,
    t: number,
    freq: number,
    dur: number,
    type: OscillatorType,
    peak = 0.2,
    attack = 0.01
  ): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    this.envelope(g, t, attack, dur, peak);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + dur + attack + 0.05);
  }

  private pluck(ctx: AudioContext, out: AudioNode, t: number, freq: number, dur: number, peak = 0.25): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.4, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.08);
    this.envelope(g, t, 0.005, dur, peak);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2500;
    osc.connect(filter).connect(g).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private click(ctx: AudioContext, out: AudioNode, t: number, freq: number, dur: number): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    this.envelope(g, t, 0.001, dur, 0.18);
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 800;
    osc.connect(f).connect(g).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private noiseBuffer(ctx: AudioContext, durSec: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * durSec);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  private noise(
    ctx: AudioContext,
    out: AudioNode,
    t: number,
    dur: number,
    peak: number,
    filter?: { type: BiquadFilterType; freq: number; q?: number }
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx, dur + 0.1);
    const g = ctx.createGain();
    this.envelope(g, t, 0.005, dur, peak);
    let chain: AudioNode = src;
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = filter.type;
      f.frequency.value = filter.freq;
      if (filter.q !== undefined) f.Q.value = filter.q;
      chain.connect(f);
      chain = f;
    }
    chain.connect(g).connect(out);
    src.start(t);
    src.stop(t + dur + 0.1);
  }

  private scratchAndChime(ctx: AudioContext, out: AudioNode, t: number): void {
    this.noise(ctx, out, t, 0.18, 0.08, { type: 'bandpass', freq: 3500, q: 1.2 });
    this.tone(ctx, out, t + 0.12, 1320, 0.5, 'sine', 0.1, 0.005);
    this.tone(ctx, out, t + 0.12, 1980, 0.4, 'sine', 0.06, 0.005);
  }

  private paperRustle(ctx: AudioContext, out: AudioNode, t: number): void {
    this.noise(ctx, out, t, 0.22, 0.12, { type: 'highpass', freq: 2000 });
    this.noise(ctx, out, t + 0.08, 0.14, 0.08, { type: 'bandpass', freq: 5000, q: 0.8 });
  }

  private combineShimmer(ctx: AudioContext, out: AudioNode, t: number): void {
    this.click(ctx, out, t, 600, 0.05);
    this.tone(ctx, out, t + 0.06, 880, 0.35, 'sine', 0.1);
    this.tone(ctx, out, t + 0.06, 1320, 0.35, 'sine', 0.08);
    this.tone(ctx, out, t + 0.06, 1760, 0.45, 'sine', 0.05);
  }

  private lowChord(ctx: AudioContext, out: AudioNode, t: number): void {
    this.tone(ctx, out, t, 174.6, 0.9, 'sine', 0.16, 0.04);   // F3
    this.tone(ctx, out, t, 220.0, 0.9, 'sine', 0.12, 0.04);   // A3
    this.tone(ctx, out, t, 261.6, 0.9, 'sine', 0.1, 0.04);    // C4
  }

  private muteClack(ctx: AudioContext, out: AudioNode, t: number): void {
    this.noise(ctx, out, t, 0.06, 0.1, { type: 'lowpass', freq: 800 });
  }

  private solveStinger(ctx: AudioContext, out: AudioNode, t: number): void {
    this.tone(ctx, out, t, 392, 0.18, 'sine', 0.18, 0.005);   // G4
    this.tone(ctx, out, t + 0.16, 587.3, 0.5, 'sine', 0.18, 0.005); // D5
    this.tone(ctx, out, t + 0.16, 880, 0.5, 'triangle', 0.08, 0.005);
  }

  private failStinger(ctx: AudioContext, out: AudioNode, t: number, peak = 0.18): void {
    this.tone(ctx, out, t, 311, 0.22, 'sawtooth', peak * 0.6, 0.005);  // Eb4
    this.tone(ctx, out, t + 0.18, 246.9, 0.45, 'sawtooth', peak, 0.005); // B3
  }

  private pageTurn(ctx: AudioContext, out: AudioNode, t: number): void {
    this.noise(ctx, out, t, 0.30, 0.10, { type: 'highpass', freq: 1500 });
  }

  private creak(ctx: AudioContext, out: AudioNode, t: number): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, t);
    osc.frequency.linearRampToValueAtTime(220, t + 0.6);
    osc.frequency.linearRampToValueAtTime(140, t + 1.0);
    this.envelope(g, t, 0.05, 1.1, 0.08);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 800;
    osc.connect(f).connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 1.2);
  }

  private rainPulse(ctx: AudioContext, out: AudioNode, t: number): void {
    this.noise(ctx, out, t, 0.6, 0.06, { type: 'highpass', freq: 1800 });
  }

  private foghorn(ctx: AudioContext, out: AudioNode, t: number): void {
    this.tone(ctx, out, t, 110, 1.6, 'sine', 0.18, 0.3);
    this.tone(ctx, out, t, 87.3, 1.6, 'sine', 0.12, 0.3);
    this.tone(ctx, out, t, 55, 1.8, 'sine', 0.08, 0.3);
  }

  private phoneRing(ctx: AudioContext, out: AudioNode, t: number): void {
    for (let i = 0; i < 4; i++) {
      const start = t + i * 0.18;
      this.tone(ctx, out, start, 1000, 0.06, 'square', 0.10, 0.001);
      this.tone(ctx, out, start + 0.05, 1200, 0.06, 'square', 0.08, 0.001);
    }
  }

  private cigaretteDrag(ctx: AudioContext, out: AudioNode, t: number): void {
    this.noise(ctx, out, t, 0.55, 0.08, { type: 'bandpass', freq: 1400, q: 0.7 });
    this.noise(ctx, out, t + 0.5, 0.6, 0.04, { type: 'lowpass', freq: 600 });
  }
}

export const SfxBank = new SfxBankImpl();
export type { SfxId };
