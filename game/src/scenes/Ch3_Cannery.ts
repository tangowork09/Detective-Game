import { SceneBase } from './SceneBase';
import { useNotebookStore } from '@/state/notebookStore';
import { useInventoryStore } from '@/state/inventoryStore';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import { buildCannery } from '@/illustrations/scenes';
import { addAtmosphere } from './atmosphere';

export class Ch3_Cannery extends SceneBase {
  constructor() { super({ key: 'ch3_cannery_scene' }); }

  create(): void {
    const { width, height } = this.scale;
    const props = buildCannery(this);
    addAtmosphere(this, width, height);
    this.enableParallax();

    let tapeFound = false;

    this.addHotspotZone(props.locker7, 'Locker 7', () => {
      if (!tapeFound) {
        useNotebookStore.getState().findClue('tape_recording');
        useNotebookStore.getState().findClue('society_medallion');
        useNotebookStore.getState().findClue('parking_ticket');
        useInventoryStore.getState().add('cassette_tape');
        useInventoryStore.getState().add('society_medallion');
        useInventoryStore.getState().add('parking_ticket');
        tapeFound = true;
        EventBus.emit('toast', { message: 'Tape, medallion, parking ticket. Restore the tape.', tone: 'success' });
      }
      EventBus.emit('puzzle:open', { puzzleId: 'audio_spectrogram', chapterId: 'ch3_cannery' });
    }, 50, 130);

    this.addHotspotZone(props.fox, 'A kid in the corner', () => {
      EventBus.emit('dialogue:start', { nodeId: 'fox_intro' });
      useNotebookStore.getState().findClue('fox_witness');
    }, 60, 80);

    this.addHotspotZone(props.garage_door, 'Garage — escape route', () => {
      const n = useNotebookStore.getState();
      if (!n.foundClues.includes('cleaned_tape')) {
        EventBus.emit('toast', { message: 'Stay. Restore the tape first.', tone: 'warn' });
        return;
      }
      EventBus.emit('puzzle:open', { puzzleId: 'parking_lot', chapterId: 'ch3_cannery' });
    }, 100, 180);

    const offSolved = EventBus.on('puzzle:solved', ({ puzzleId }) => {
      if (puzzleId === 'audio_spectrogram') {
        useNotebookStore.getState().findClue('cleaned_tape');
        useInventoryStore.getState().add('cleaned_tape');
        EventBus.emit('toast', { message: '"Look for the keeper of the light."', tone: 'success' });
      }
      if (puzzleId === 'parking_lot') {
        useGameStore.getState().completeChapter('ch3_cannery');
        useGameStore.getState().setChapter('ch4_gala');
        useGameStore.getState().setScene('ch4_gala');
      }
    });

    EventBus.emit('dialogue:start', { nodeId: 'ch3_arrival' });
    this.titlePlate('THE OLD CANNERY — DOCKS, NIGHT');
    this.events.on('shutdown', () => offSolved());
    this.scale.on('resize', () => this.scene.restart());
  }
}
