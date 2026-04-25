/**
 * Ad port. Real impl plugs in AdMob/LevelPlay. Mock simulates a 3s "ad" so the
 * full F2P loop runs without a paid SDK account. ISP: tiny surface.
 */
export type AdRewardType = 'resolve' | 'cigarette' | 'tokens' | 'skip-credit';

export interface AdReward {
  type: AdRewardType;
  amount: number;
}

export interface IAdProvider {
  available(): Promise<boolean>;
  showRewarded(reward: AdReward): Promise<{ granted: boolean; reason?: string }>;
}

export class MockAdProvider implements IAdProvider {
  private nextDelay = 1500; // ms simulated load
  private nextDuration = 1500; // ms simulated playback

  constructor() {
    if (typeof import.meta !== 'undefined' && !import.meta.env?.DEV) {
      console.warn(
        '[MockAdProvider] Non-DEV build. Replace with AdMob/LevelPlay before shipping. Rewards grant locally without showing real ads.'
      );
    }
  }

  async available(): Promise<boolean> {
    return true;
  }

  async showRewarded(_reward: AdReward): Promise<{ granted: boolean; reason?: string }> {
    await sleep(this.nextDelay);
    await sleep(this.nextDuration);
    return { granted: true };
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
