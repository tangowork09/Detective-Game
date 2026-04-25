import { SceneBase } from './SceneBase';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import { addAtmosphere } from './atmosphere';
import { gradientRect } from '@/illustrations/draw';

export class Ch8_Epilogue extends SceneBase {
  constructor() { super({ key: 'ch8_epilogue_scene' }); }

  create(): void {
    const { width, height } = this.scale;
    const ending = useGameStore.getState().ending ?? 'C_ash';

    // sky based on ending
    const skyStops = ending === 'A_justice'
      ? [{ offset: 0, color: '#1a3a4a' }, { offset: 1, color: '#3a4a55' }]
      : ending === 'B_mercy'
        ? [{ offset: 0, color: '#2a2a30' }, { offset: 1, color: '#3a2a30' }]
        : [{ offset: 0, color: '#0a0a14' }, { offset: 1, color: '#1a1410' }];
    const sky = gradientRect(this, width, height, skyStops);
    sky.setDisplaySize(width, height);
    sky.setPosition(width / 2, height / 2);
    sky.setDepth(-50);

    // ferry on water
    const water = this.add.graphics().setDepth(-40);
    water.fillStyle(0x0a1014, 1);
    water.fillRect(0, height * 0.7, width, height * 0.3);
    for (let i = 0; i < 30; i++) {
      water.lineStyle(1, 0xf1e7d3, 0.1);
      water.lineBetween(Math.random() * width, height * 0.7 + Math.random() * height * 0.3, Math.random() * 30 + 30, height * 0.7 + Math.random() * height * 0.3);
    }

    // ferry silhouette
    const ferry = this.add.graphics().setDepth(-15);
    ferry.fillStyle(0x1a1410, 1);
    ferry.fillRect(width * 0.3, height * 0.55, 200, 80);
    ferry.fillStyle(0xd9a86c, 0.7);
    ferry.fillRect(width * 0.36, height * 0.6, 8, 8);  // window light
    ferry.fillRect(width * 0.42, height * 0.6, 8, 8);

    // Adrian silhouette on rail
    const adrian = this.add.graphics().setDepth(-10);
    adrian.fillStyle(0x000000, 1);
    adrian.fillRect(width * 0.28, height * 0.45, 14, 30);
    adrian.fillCircle(width * 0.28 + 7, height * 0.42, 8);

    addAtmosphere(this, width, height);

    const node = ending === 'A_justice' ? 'ending_A' : ending === 'B_mercy' ? 'ending_B' : 'ending_C';
    EventBus.emit('dialogue:start', { nodeId: node });

    const offDialogue = EventBus.on('dialogue:end', ({ nodeId }) => {
      if (nodeId === node) {
        EventBus.emit('toast', { message: `Ending: ${ending.replace('_', ' — ')}. Roll credits.`, tone: 'success' });
        this.continueButton(width, height, 'BACK TO MENU ▸', () => useGameStore.getState().setScene('main_menu'));
      }
    });

    this.events.on('shutdown', () => offDialogue());
    this.scale.on('resize', () => this.scene.restart());
  }
}
