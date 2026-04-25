/**
 * Lightweight service container. Avoid heavy DI lib — keep deps explicit and
 * swappable. Consumers `import { services }` and read by interface.
 */
import { type ISaveAdapter, LocalStorageSaveAdapter, MemorySaveAdapter } from './SaveAdapter';
import { type IAudioService, HowlerAudioService, NullAudioService } from '@/audio/AudioService';
import { type IAdProvider, MockAdProvider } from '@/monetization/IAdProvider';
import { type IIapProvider, MockIapProvider } from '@/monetization/IIapProvider';

export interface Services {
  save: ISaveAdapter;
  audio: IAudioService;
  ads: IAdProvider;
  iap: IIapProvider;
}

export const services: Services = {
  save: typeof window !== 'undefined' && window.localStorage
    ? new LocalStorageSaveAdapter()
    : new MemorySaveAdapter(),
  audio: typeof window !== 'undefined' ? new HowlerAudioService() : new NullAudioService(),
  ads: new MockAdProvider(),
  iap: new MockIapProvider(),
};

export function initServices(): void {
  // Hook for any deferred wiring, e.g., warming the audio context after a user gesture.
  if (typeof window !== 'undefined') {
    const unlock = () => {
      services.audio.resumeContext();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
  }
}
