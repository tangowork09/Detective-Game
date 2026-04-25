import { SceneBase } from './SceneBase';
import { useNotebookStore } from '@/state/notebookStore';
import { useInventoryStore } from '@/state/inventoryStore';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import { buildGala } from '@/illustrations/scenes';
import { addAtmosphere } from './atmosphere';

export class Ch4_Gala extends SceneBase {
  constructor() { super({ key: 'ch4_gala_scene' }); }

  create(): void {
    const { width, height } = this.scale;
    const props = buildGala(this);
    addAtmosphere(this, width, height);
    this.enableParallax();

    let chessSolved = false;

    this.addHotspotZone(props.guestbook, 'A guestbook on a pedestal', () => {
      useNotebookStore.getState().findClue('guestbook_clara');
      this.showExamine({
        title: 'Guestbook',
        body: 'Last week. Clara Vale. Signed without a glance over her shoulder.\n\nShe was here. Voluntarily.',
      });
    });

    this.addHotspotZone(props.chess, "Mayor's chess game", () => {
      if (!chessSolved) {
        EventBus.emit('puzzle:open', { puzzleId: 'chess', chapterId: 'ch4_gala' });
      } else {
        EventBus.emit('toast', { message: 'Mate confirmed. Try the safe.', tone: 'info' });
      }
    });

    this.addHotspotZone(props.portrait, 'A portrait of the founder', () => {
      const n = useNotebookStore.getState();
      if (!n.foundClues.includes('chess_position')) {
        this.showExamine({ title: 'Portrait', body: 'A safe behind the canvas. You need a number first.' });
        return;
      }
      EventBus.emit('puzzle:open', { puzzleId: 'safe', chapterId: 'ch4_gala' });
    });

    const offSolved = EventBus.on('puzzle:solved', ({ puzzleId }) => {
      if (puzzleId === 'chess') {
        chessSolved = true;
        useNotebookStore.getState().findClue('chess_position');
        EventBus.emit('toast', { message: 'F-6-H-7. Find the safe.', tone: 'success' });
      }
      if (puzzleId === 'safe') {
        useNotebookStore.getState().findClue('resignation_letter');
        useInventoryStore.getState().add('mayors_safe_note');
        EventBus.emit('dialogue:start', { nodeId: 'mayor_confront' });
      }
    });

    const offDialogue = EventBus.on('dialogue:end', ({ nodeId }) => {
      if (nodeId === 'mayor_confront') {
        useNotebookStore.getState().findClue('mayor_warning');
        useNotebookStore.getState().findClue('reed_at_gala');
      }
    });

    EventBus.emit('dialogue:start', { nodeId: 'ch4_arrival' });
    this.titlePlate('HOLLOWAY MANOR — THE GALA');

    this.continueButton(width, height, 'TO THE LIGHTHOUSE ▸', () => {
      const n = useNotebookStore.getState();
      if (!n.foundClues.includes('mayor_warning')) {
        EventBus.emit('toast', { message: 'Open the safe before you leave.', tone: 'warn' });
        return;
      }
      useGameStore.getState().completeChapter('ch4_gala');
      useGameStore.getState().setChapter('ch5_lighthouse');
      useGameStore.getState().setScene('ch5_lighthouse');
    });

    this.events.on('shutdown', () => { offSolved(); offDialogue(); });
    this.scale.on('resize', () => this.scene.restart());
  }
}
