import { SceneBase } from './SceneBase';
import { useNotebookStore } from '@/state/notebookStore';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import { buildLighthouse } from '@/illustrations/scenes';
import { addAtmosphere } from './atmosphere';

export class Ch5_Lighthouse extends SceneBase {
  constructor() { super({ key: 'ch5_lighthouse_scene' }); }

  create(): void {
    const { width, height } = this.scale;
    const props = buildLighthouse(this);
    addAtmosphere(this, width, height);
    this.enableParallax();

    let mirrorSolved = false;
    let constellationSolved = false;
    let musicSolved = false;

    this.addHotspotZone(props.logbook, "Pike's logbook", () => {
      useNotebookStore.getState().findClue('pike_logbook');
      this.showExamine({
        title: "Pike's Logbook",
        body: 'Forty years of entries. Eclipses circled in red. Every disappearance Clara catalogued — match for match.',
      });
    });

    this.addHotspotZone(props.star_chart, 'Star chart on the wall', () => {
      useNotebookStore.getState().findClue('constellation_chart');
      EventBus.emit('puzzle:open', { puzzleId: 'constellation', chapterId: 'ch5_lighthouse' });
    });

    this.addHotspotZone(props.lens, 'The lens room', () => {
      EventBus.emit('puzzle:open', { puzzleId: 'mirror_beam', chapterId: 'ch5_lighthouse' });
    });

    this.addHotspotZone(props.music_box, 'A music box', () => {
      useNotebookStore.getState().findClue('music_box');
      EventBus.emit('puzzle:open', { puzzleId: 'music_box', chapterId: 'ch5_lighthouse' });
    });

    const offSolved = EventBus.on('puzzle:solved', ({ puzzleId }) => {
      if (puzzleId === 'mirror_beam') {
        mirrorSolved = true;
        useNotebookStore.getState().findClue('hidden_door');
        EventBus.emit('toast', { message: 'A door behind the lens.', tone: 'success' });
      }
      if (puzzleId === 'constellation') constellationSolved = true;
      if (puzzleId === 'music_box') musicSolved = true;
      if (mirrorSolved && constellationSolved && musicSolved) {
        EventBus.emit('toast', { message: 'The floor opens. Down.', tone: 'success' });
        EventBus.emit('dialogue:start', { nodeId: 'pike_meet' });
      }
    });

    const offDialogue = EventBus.on('dialogue:end', ({ nodeId }) => {
      if (nodeId === 'pike_meet') {
        useGameStore.getState().completeChapter('ch5_lighthouse');
        useGameStore.getState().setChapter('ch6_vault');
        useGameStore.getState().setScene('ch6_vault');
      }
    });

    EventBus.emit('dialogue:start', { nodeId: 'ch5_arrival' });
    this.titlePlate('THE LIGHTHOUSE — MIDNIGHT');

    this.events.on('shutdown', () => { offSolved(); offDialogue(); });
    this.scale.on('resize', () => this.scene.restart());
  }
}
