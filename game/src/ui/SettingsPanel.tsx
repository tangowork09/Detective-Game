import { useSettingsStore } from '@/state/settingsStore';

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const s = useSettingsStore();
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl tracking-widest text-noir-amber">SETTINGS</h2>
        <button onClick={onClose} aria-label="Back" className="rounded border border-noir-fog px-2 py-1">✕</button>
      </div>

      <Row label="Difficulty">
        <select
          value={s.difficulty}
          onChange={(e) => s.setDifficulty(e.target.value as 'detective' | 'sleuth' | 'phantom')}
          className="rounded border border-noir-fog bg-noir-bg p-1 text-sm"
        >
          <option value="detective">Detective (default)</option>
          <option value="sleuth">Sleuth</option>
          <option value="phantom">Phantom</option>
        </select>
      </Row>

      <Toggle label="Accessibility Mode (no timers, unlimited hints)" value={s.accessibilityMode} onChange={s.setAccessibilityMode} />
      <Toggle label="Colorblind safe (dashed strings)" value={s.colorblind} onChange={s.setColorblind} />
      <Toggle label="Reduced motion" value={s.reducedMotion} onChange={s.setReducedMotion} />
      <Toggle label="Subtitles" value={s.subtitles} onChange={s.setSubtitles} />

      <Row label="Text size">
        <select
          value={s.textScale}
          onChange={(e) => s.setTextScale(Number(e.target.value) as 100 | 110 | 125 | 150)}
          className="rounded border border-noir-fog bg-noir-bg p-1 text-sm"
        >
          <option value={100}>Standard</option>
          <option value={110}>Large</option>
          <option value={125}>Larger</option>
          <option value={150}>Largest</option>
        </select>
      </Row>

      <Slider label="Master volume" value={s.masterVolume} onChange={s.setMasterVolume} />
      <Slider label="Music" value={s.musicVolume} onChange={s.setMusicVolume} />
      <Slider label="SFX" value={s.sfxVolume} onChange={s.setSfxVolume} />

      <Toggle label="Voiceover (browser TTS)" value={s.voiceoverEnabled} onChange={s.setVoiceoverEnabled} />
      <Slider label="Voiceover volume" value={s.voiceoverVolume} onChange={s.setVoiceoverVolume} />
      <Row label="Voiceover speed">
        <input
          type="range"
          min={0.7}
          max={1.4}
          step={0.05}
          value={s.voiceoverRate}
          onChange={(e) => s.setVoiceoverRate(Number(e.target.value))}
        />
      </Row>
      <p className="font-body text-[10px] text-noir-paper/50">
        Voiceover uses your browser's built-in voices. Voice quality varies by browser/OS — Chrome+macOS gives the best
        cast variety. Disable if you prefer subtitles only.
      </p>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex items-center justify-between gap-3 font-body text-sm text-noir-paper">
      <span>{label}</span>
      <span>{children}</span>
    </label>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (b: boolean) => void }) {
  return (
    <Row label={label}>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
    </Row>
  );
}

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <Row label={label}>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </Row>
  );
}
