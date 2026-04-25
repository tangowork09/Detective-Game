import { SceneBase } from './SceneBase';
import { useNotebookStore } from '@/state/notebookStore';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import { buildChapel } from '@/illustrations/scenes';
import { addAtmosphere } from './atmosphere';

export class Ch7_Eclipse extends SceneBase {
  private timerText?: Phaser.GameObjects.Text;
  private timerStart = 0;
  private timerActive = false;

  constructor() { super({ key: 'ch7_eclipse_scene' }); }

  create(): void {
    const { width, height } = this.scale;
    const props = buildChapel(this);
    addAtmosphere(this, width, height);
    this.enableParallax();

    let phase: 0 | 1 | 2 | 3 = 0;
    const advance = () => {
      phase = (phase + 1) as 0 | 1 | 2 | 3;
      if (phase === 1) {
        EventBus.emit('puzzle:open', { puzzleId: 'memory_pairs', chapterId: 'ch7_eclipse' });
      }
      if (phase === 2) {
        EventBus.emit('dialogue:start', { nodeId: 'pike_phase2_open' });
      }
      if (phase === 3) {
        EventBus.emit('puzzle:open', { puzzleId: 'final_cipher', chapterId: 'ch7_eclipse' });
      }
    };

    // 3-min timer
    this.timerStart = Date.now();
    this.timerActive = true;
    this.timerText = this.add.text(width / 2, 60, '03:00', {
      fontFamily: 'Bebas Neue', fontSize: '40px', color: '#b8413a',
    }).setOrigin(0.5).setDepth(50);

    this.time.addEvent({ delay: 200, loop: true, callback: () => {
      if (!this.timerActive) return;
      const elapsed = Date.now() - this.timerStart;
      const remaining = Math.max(0, 180_000 - elapsed);
      const m = Math.floor(remaining / 60_000);
      const s = Math.floor((remaining % 60_000) / 1000);
      this.timerText?.setText(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
      if (remaining === 0 && this.timerActive) {
        this.timerActive = false;
        useGameStore.getState().setEnding('C_ash');
        EventBus.emit('toast', { message: 'The eclipse peaks. Pike vanishes into the fog.', tone: 'warn' });
        useGameStore.getState().setScene('ch8_epilogue');
      }
    }});

    this.addHotspotZone(props.altar, 'Approach the altar', () => {
      if (phase === 0) advance();
    });

    this.addHotspotZone(props.pike, 'Eleanor Pike', () => {
      if (phase === 0) advance();
      else if (phase === 2) EventBus.emit('dialogue:start', { nodeId: 'pike_phase2_open' });
    });

    const offSolved = EventBus.on('puzzle:solved', ({ puzzleId }) => {
      if (puzzleId === 'memory_pairs') {
        const trust = useGameStore.getState().trustReed;
        if (trust >= 50) {
          EventBus.emit('toast', { message: "Reed kicks in the door. He's with you.", tone: 'success' });
        } else {
          EventBus.emit('toast', { message: "Reed didn't come. Pike's accomplices are awake.", tone: 'warn' });
        }
        advance();
      }
      if (puzzleId === 'final_cipher') {
        this.timerActive = false;
        const hasCipher = useNotebookStore.getState().hasClue('founding_cipher');
        const ending = hasCipher ? 'A_justice' : 'B_mercy';
        useGameStore.getState().setEnding(ending);
        EventBus.emit('dialogue:start', { nodeId: hasCipher ? 'pike_break_correct' : 'pike_break_wrong' });
      }
    });

    const offDialogue = EventBus.on('dialogue:end', ({ nodeId }) => {
      if (nodeId === 'pike_phase2_open') advance();
      if (nodeId === 'pike_break_correct' || nodeId === 'pike_break_wrong') {
        useGameStore.getState().completeChapter('ch7_eclipse');
        useGameStore.getState().setScene('ch8_epilogue');
      }
    });

    EventBus.emit('dialogue:start', { nodeId: 'ch7_arrival' });
    this.titlePlate('THE OLD CHAPEL — ECLIPSE BEGINS');

    this.events.on('shutdown', () => { offSolved(); offDialogue(); });
    this.scale.on('resize', () => this.scene.restart());
  }
}
