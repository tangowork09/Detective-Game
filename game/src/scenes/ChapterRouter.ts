import Phaser from 'phaser';
import { useGameStore } from '@/state/gameStore';

const SCENE_TO_KEY: Record<string, string> = {
  ch0_apartment: 'ch0_apartment_scene',
  ch1_inn: 'ch1_inn_scene',
  ch2_library: 'ch2_library_scene',
  ch3_cannery: 'ch3_cannery_scene',
  ch4_gala: 'ch4_gala_scene',
  ch5_lighthouse: 'ch5_lighthouse_scene',
  ch6_vault: 'ch6_vault_scene',
  ch7_eclipse: 'ch7_eclipse_scene',
  ch8_epilogue: 'ch8_epilogue_scene',
};

const CHAPTER_TO_SCENE: Record<string, string> = SCENE_TO_KEY;

export class ChapterRouter extends Phaser.Scene {
  private currentKey: string | null = null;
  private unsub: (() => void) | null = null;

  constructor() { super({ key: 'chapter_router' }); }

  create(): void {
    const sync = (sceneId: string, chapterId: string) => {
      const key = SCENE_TO_KEY[sceneId] ?? CHAPTER_TO_SCENE[chapterId] ?? null;
      if (!key) {
        if (this.currentKey) {
          this.scene.stop(this.currentKey);
          this.currentKey = null;
        }
        return;
      }
      if (key === this.currentKey) return;
      if (this.currentKey) this.scene.stop(this.currentKey);
      this.scene.launch(key);
      this.currentKey = key;
    };

    const initial = useGameStore.getState();
    sync(initial.sceneId, initial.chapterId);

    this.unsub = useGameStore.subscribe((state, prev) => {
      if (state.sceneId !== prev.sceneId || state.chapterId !== prev.chapterId) {
        sync(state.sceneId, state.chapterId);
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.unsub?.());
  }
}
