import { SceneBase } from './SceneBase';
import { useNotebookStore } from '@/state/notebookStore';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import { buildVault } from '@/illustrations/scenes';
import { addAtmosphere } from './atmosphere';

export class Ch6_Vault extends SceneBase {
  constructor() { super({ key: 'ch6_vault_scene' }); }

  create(): void {
    const { width, height } = this.scale;
    const props = buildVault(this);
    addAtmosphere(this, width, height);
    this.enableParallax();

    let wireDefused = false;

    this.addHotspotZone(props.carved_wall, 'Names carved in stone', () => {
      useNotebookStore.getState().findClue('carved_names');
      this.showExamine({
        title: 'The Wall of Names',
        body: 'Every victim. Going back a hundred years. They counted. They remembered. They kept doing it.',
      });
    });

    this.addHotspotZone(props.candles, 'Five candles, five colors', () => {
      if (!wireDefused) EventBus.emit('puzzle:open', { puzzleId: 'wire_defuse', chapterId: 'ch6_vault' });
      else EventBus.emit('toast', { message: 'Defused. The door holds.', tone: 'info' });
    });

    this.addHotspotZone(props.iron_box, 'An iron box', () => {
      if (!wireDefused) {
        EventBus.emit('toast', { message: 'The door is rigged. Defuse first.', tone: 'warn' });
        return;
      }
      // logic combination — derived from in-world clues
      EventBus.emit('puzzle:open', { puzzleId: 'safe', chapterId: 'ch6_vault' });
    });

    this.addHotspotZone(props.phone, 'A phone, ringing', () => {
      EventBus.emit('dialogue:start', { nodeId: 'ch6_clara_call' });
      useNotebookStore.getState().findClue('clara_call');
    });

    const offSolved = EventBus.on('puzzle:solved', ({ puzzleId }) => {
      if (puzzleId === 'wire_defuse') {
        wireDefused = true;
        EventBus.emit('toast', { message: 'Defused. Try the iron box.', tone: 'success' });
      }
      if (puzzleId === 'safe' && wireDefused) {
        useNotebookStore.getState().findClue('iron_box');
        useNotebookStore.getState().findClue('clara_journal');
        EventBus.emit('toast', { message: "Clara's journal — chapel on the cliff.", tone: 'success' });
      }
    });

    EventBus.emit('dialogue:start', { nodeId: 'ch6_clara_call' });
    this.titlePlate('VAULT BENEATH THE LIGHT');

    this.continueButton(width, height, 'TO THE CHAPEL ▸', () => {
      const n = useNotebookStore.getState();
      if (!n.foundClues.includes('clara_journal')) {
        EventBus.emit('toast', { message: "Open the iron box first.", tone: 'warn' });
        return;
      }
      useGameStore.getState().completeChapter('ch6_vault');
      useGameStore.getState().setChapter('ch7_eclipse');
      useGameStore.getState().setScene('ch7_eclipse');
    });

    this.events.on('shutdown', () => offSolved());
    this.scale.on('resize', () => this.scene.restart());
  }
}
