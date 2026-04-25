/**
 * Cross-cutting audio wiring. Subscribes once to the EventBus and routes
 * events to procedural SFX. Lives apart from individual UI/scene code so
 * adding a sound = adding one line here, not touching ten files.
 */

import { EventBus } from '@/core/EventBus';
import { SfxBank } from './SfxBank';
import { TtsService } from './TtsService';
import { useSettingsStore } from '@/state/settingsStore';

let bound = false;

export function bindAudioToEvents(): void {
  if (bound) return;
  bound = true;

  EventBus.on('clue:found', () => SfxBank.play('clue_found'));
  EventBus.on('item:added', () => SfxBank.play('item_added'));
  EventBus.on('corkboard:linked', () => SfxBank.play('corkboard_correct'));
  EventBus.on('puzzle:open', () => SfxBank.play('page_turn'));
  EventBus.on('puzzle:solved', () => SfxBank.play('puzzle_solve'));
  EventBus.on('puzzle:failed', () => SfxBank.play('puzzle_fail'));
  EventBus.on('resolve:lost', () => SfxBank.play('resolve_lost'));
  EventBus.on('resolve:empty', () => SfxBank.play('phone_ring'));
  EventBus.on('hint:requested', () => SfxBank.play('cigarette_drag'));
  EventBus.on('toast', ({ tone }) => {
    if (tone === 'success') SfxBank.play('clue_found');
    else if (tone === 'warn') SfxBank.play('corkboard_wrong');
  });
  EventBus.on('dialogue:end', () => TtsService.stop());

  // Mirror settings into both audio engines.
  const apply = () => {
    const s = useSettingsStore.getState();
    SfxBank.setVolume(s.sfxVolume * s.masterVolume);
    SfxBank.setMuted(s.masterVolume <= 0.001);
    TtsService.setMasterVolume(s.voiceoverVolume * s.masterVolume);
    TtsService.setRate(s.voiceoverRate);
    TtsService.setEnabled(s.voiceoverEnabled);
  };
  apply();
  useSettingsStore.subscribe(apply);
}
