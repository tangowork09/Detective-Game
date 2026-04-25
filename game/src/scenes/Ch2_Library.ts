import { SceneBase } from './SceneBase';
import { useNotebookStore } from '@/state/notebookStore';
import { useInventoryStore } from '@/state/inventoryStore';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import { buildLibrary } from '@/illustrations/scenes';
import { addAtmosphere } from '@/scenes/atmosphere';

export class Ch2_Library extends SceneBase {
  constructor() { super({ key: 'ch2_library_scene' }); }

  create(): void {
    const { width, height } = this.scale;
    const props = buildLibrary(this);
    addAtmosphere(this, width, height);
    this.enableParallax();

    let archiveUnlocked = false;

    this.addHotspotZone(props.card_catalog, 'Card catalogs', () => {
      useNotebookStore.getState().findClue('genealogy_book');
      this.showExamine({
        title: 'Genealogy of the Seven',
        body: 'Holloway. Pike. Kade. Reed. Bryce. Aldritch. Sterling.\n\nReed is on the list.',
      });
    });

    this.addHotspotZone(props.microfiche, 'Microfiche reader', () => {
      useNotebookStore.getState().findClue('microfiche_1887');
      this.showExamine({
        title: '1887 Newspaper',
        body: '"WRECK OFF HOLLOW POINT — Seven Survivors Found Town."\n\nSame seven names. Ninety-four years apart.',
      });
    });

    this.addHotspotZone(props.shelf_book, 'Moby Dick (page 137)', () => {
      useNotebookStore.getState().findClue('coded_letter');
      useInventoryStore.getState().add('coded_letter');
      EventBus.emit('toast', { message: "Clara's coded letter — combine with the cipher wheel.", tone: 'success' });
    });

    this.addHotspotZone(props.globe, 'A heavy brass globe', () => {
      useNotebookStore.getState().findClue('cipher_wheel');
      useInventoryStore.getState().add('cipher_wheel');
      EventBus.emit('toast', { message: "Cipher wheel inside the globe.", tone: 'success' });
    });

    this.addHotspotZone(props.archive_door, 'Archive door (locked)', () => {
      if (archiveUnlocked) {
        EventBus.emit('puzzle:open', { puzzleId: 'cipher_wheel', chapterId: 'ch2_library' });
      } else {
        EventBus.emit('puzzle:open', { puzzleId: 'lockpick', chapterId: 'ch2_library' });
      }
    });

    const offSolved = EventBus.on('puzzle:solved', ({ puzzleId }) => {
      if (puzzleId === 'lockpick') {
        archiveUnlocked = true;
        EventBus.emit('toast', { message: 'Archive open. Now decode the letter.', tone: 'success' });
      }
      if (puzzleId === 'cipher_wheel') {
        useNotebookStore.getState().findClue('decoded_message');
        useInventoryStore.getState().add('decoded_letter');
        EventBus.emit('dialogue:start', { nodeId: 'reed_library' });
      }
    });

    const offDialogueEnd = EventBus.on('dialogue:end', ({ nodeId }) => {
      if (nodeId === 'reed_library' || nodeId === 'reed_neutral' || nodeId === 'reed_ally' || nodeId === 'reed_distrust') {
        if (nodeId === 'reed_ally') useGameStore.getState().bumpTrustReed(35);
        if (nodeId === 'reed_distrust') useGameStore.getState().bumpTrustReed(-25);
        useNotebookStore.getState().findClue('reed_offers_help');
      }
    });

    EventBus.emit('dialogue:start', { nodeId: 'ch2_arrival' });

    this.titlePlate('HOLLOW BAY PUBLIC LIBRARY — 11 PM');
    this.continueButton(width, height, 'TO THE CANNERY ▸', () => {
      const n = useNotebookStore.getState();
      if (!n.foundClues.includes('decoded_message')) {
        EventBus.emit('toast', { message: 'Decode the letter first.', tone: 'warn' });
        return;
      }
      useGameStore.getState().completeChapter('ch2_library');
      useGameStore.getState().setChapter('ch3_cannery');
      useGameStore.getState().setScene('ch3_cannery');
    });

    this.events.on('shutdown', () => { offSolved(); offDialogueEnd(); });
    this.scale.on('resize', () => this.scene.restart());
  }
}
