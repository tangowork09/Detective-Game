import { SceneBase } from './SceneBase';
import { useNotebookStore } from '@/state/notebookStore';
import { useInventoryStore } from '@/state/inventoryStore';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import {
  drawWoodPanelWall,
  drawFloorBoards,
  drawWindow,
  drawRainOverWindow,
  drawOilLamp,
  drawPainting,
  drawMatchbook,
  drawReceipt,
  drawTornPhotoOnFloor,
  drawDoor,
  drawDustMotes,
  drawDeskWithItems,
  radialGlow,
} from '@/illustrations/draw';
import Phaser from 'phaser';

/**
 * Chapter 1 — The Lighthouse Inn, Room 12. Wood-panel walls, oil-lamp halo,
 * salt-stained floorboards, painting that conceals the torn photo.
 */
export class Ch1_InnRoom extends SceneBase {
  private painting?: Phaser.GameObjects.Container;
  private photoFloor?: Phaser.GameObjects.Container;
  private foundBoth = false;

  constructor() {
    super({ key: 'ch1_inn_scene' });
  }

  create(): void {
    const { width, height } = this.scale;

    // WALL — wood panels
    const wall = drawWoodPanelWall(this, width, height * 0.72);
    wall.setDepth(-50);
    this.addParallaxLayer(wall, 0.05);

    // FLOOR
    const floor = drawFloorBoards(this, width, height * 0.42);
    floor.setPosition(0, height * 0.58);
    floor.setDepth(-40);

    // STORM window — sea view (dark)
    const seaView = this.add.container(0, 0);
    const sky = this.add.rectangle(0, -50, 220, 220, 0x141d24);
    seaView.add(sky);
    const sea = this.add.rectangle(0, 80, 220, 100, 0x0a1216);
    seaView.add(sea);
    const lampDot = this.add.circle(60, -60, 4, 0xd9a86c, 0.85);
    seaView.add(lampDot);
    this.tweens.add({ targets: lampDot, alpha: { from: 0.4, to: 0.95 }, duration: 1500, yoyo: true, repeat: -1, ease: 'sine.inOut' });

    const win = drawWindow(this, width * 0.16, height * 0.4, 220, 280, seaView);
    win.setDepth(-20);
    this.addParallaxLayer(win, 0.18);
    drawRainOverWindow(this, win, 220, 280, 1.2);

    // light shaft from window
    this.addLightShaft(width * 0.16, height * 0.4 + 90, 280, 240, 0.08);

    // OIL LAMP on bedside
    const lamp = drawOilLamp(this, width * 0.78, height * 0.34);
    lamp.setDepth(-10);

    // FLOOR POOL of warm light beneath lamp
    const floorPool = radialGlow(this, 380, 'rgba(217,168,108,0.16)', 'rgba(217,168,108,0)');
    floorPool.setPosition(width * 0.78, height * 0.85);
    floorPool.setDepth(-39);

    // BEDSIDE TABLE with matchbook
    const bedside = drawDeskWithItems(this, width * 0.78, height * 0.55, 130, 40);
    bedside.setDepth(-12);
    const matchbook = drawMatchbook(this, width * 0.78, height * 0.5);
    matchbook.setDepth(-9);
    matchbook.setAngle(-6);

    // DRESSER + receipt
    const dresser = drawDeskWithItems(this, width * 0.32, height * 0.66, 200, 50);
    dresser.setDepth(-12);
    const receipt = drawReceipt(this, width * 0.32, height * 0.62);
    receipt.setDepth(-9);

    // PAINTING (covers torn photo location)
    this.painting = drawPainting(this, width * 0.5, height * 0.4, 200, 240);
    this.painting.setDepth(-10);
    this.addParallaxLayer(this.painting, 0.12);

    // DOOR on right
    const door = drawDoor(this, width * 0.94, height * 0.55, 100, 220);
    door.setDepth(-12);

    // DUST MOTES
    const motes = drawDustMotes(this, width, height, 28);
    motes.setDepth(20);
    motes.setBlendMode(Phaser.BlendModes.ADD);

    // FILM ATMOSPHERICS
    this.addVignette(width, height);
    this.addFilmGrain(width, height);

    this.enableParallax();

    // ---------------- HOTSPOTS ----------------

    this.addHotspot({
      id: 'matchbook',
      x: width * 0.78,
      y: height * 0.5,
      width: 75,
      height: 50,
      label: 'A matchbook',
      onActivate: () => {
        useNotebookStore.getState().findClue('matchbook_cannery');
        useInventoryStore.getState().add('matchbook_cannery');
        EventBus.emit('toast', { message: '"The Cannery" — Vivian left this for you.', tone: 'success' });
        this.tweens.add({ targets: matchbook, alpha: 0, y: matchbook.y - 30, duration: 400, onComplete: () => matchbook.destroy() });
      },
      oneShot: true,
    });

    this.addHotspot({
      id: 'painting',
      x: width * 0.5,
      y: height * 0.4,
      width: 220,
      height: 260,
      label: 'A crooked painting',
      onActivate: () => {
        if (this.painting) {
          this.tweens.add({
            targets: this.painting,
            x: width * 0.5 + 240,
            angle: 14,
            duration: 700,
            ease: 'cubic.out',
          });
        }
        useNotebookStore.getState().findClue('torn_photo_pieces');
        useInventoryStore.getState().add('torn_photo_a');
        useInventoryStore.getState().add('torn_photo_b');
        EventBus.emit('toast', { message: 'Two torn photo halves. Combine them in your satchel.', tone: 'info' });
        this.foundBoth = true;
        // reveal hidden floor pieces
        if (!this.photoFloor) {
          this.photoFloor = drawTornPhotoOnFloor(this, width * 0.5, height * 0.74);
          this.photoFloor.setDepth(-9);
          this.photoFloor.setAlpha(0);
          this.tweens.add({ targets: this.photoFloor, alpha: 1, duration: 800 });
        }
      },
      oneShot: true,
    });

    this.addHotspot({
      id: 'receipt',
      x: width * 0.32,
      y: height * 0.62,
      width: 100,
      height: 60,
      label: 'A library receipt',
      onActivate: () => {
        useNotebookStore.getState().findClue('library_receipt');
        useInventoryStore.getState().add('library_receipt');
        this.tweens.add({ targets: receipt, alpha: 0, y: receipt.y - 30, duration: 400, onComplete: () => receipt.destroy() });
      },
      oneShot: true,
    });

    this.addHotspot({
      id: 'door',
      x: width * 0.94,
      y: height * 0.55,
      width: 110,
      height: 230,
      label: 'Door — listen',
      onActivate: () => this.emitDialogue('vivian_intro'),
    });

    const offItem = EventBus.on('item:added', ({ itemId }) => {
      if (itemId === 'reassembled_photo') {
        useNotebookStore.getState().findClue('reassembled_photo');
        EventBus.emit('toast', { message: 'The photo is whole. Six faces. One circled.', tone: 'success' });
      }
    });

    const offSolved = EventBus.on('puzzle:solved', ({ puzzleId }) => {
      if (puzzleId === 'sliding_tile') {
        EventBus.emit('toast', { message: 'Pike. The circle was around Pike.', tone: 'success' });
      }
    });

    this.addHotspot({
      id: 'photo_floor',
      x: width * 0.5,
      y: height * 0.74,
      width: 130,
      height: 70,
      label: 'Pieces on the floor',
      onActivate: () => {
        if (!this.foundBoth) {
          this.showExamine({ title: 'Floorboards', body: 'Salt-stained pine. Nothing here. Yet.' });
          return;
        }
        EventBus.emit('puzzle:open', { puzzleId: 'sliding_tile', chapterId: 'ch1_inn' });
      },
    });

    // Title plate
    this.add
      .text(width / 2, height * 0.06, 'THE LIGHTHOUSE INN — ROOM 12.', {
        fontFamily: 'Bebas Neue',
        fontSize: '20px',
        color: '#d9a86c',
      })
      .setOrigin(0.5, 0)
      .setAlpha(0)
      .setDepth(50);
    this.tweens.add({ targets: this.children.list[this.children.list.length - 1], alpha: 0.9, duration: 1400 });

    this.events.on('shutdown', () => {
      offItem();
      offSolved();
    });

    this.scale.on('resize', () => this.scene.restart());

    // Continue button — bottom-right
    const finishBtn = this.add
      .text(width - 16, height - 16, 'CATCH THE TRAIN ▸', {
        fontFamily: 'Bebas Neue',
        fontSize: '18px',
        color: '#d9a86c',
        backgroundColor: '#0b1418cc',
        padding: { x: 10, y: 8 },
      })
      .setOrigin(1, 1)
      .setInteractive({ useHandCursor: true })
      .setDepth(50);
    finishBtn.on('pointerover', () => finishBtn.setStyle({ color: '#f1e7d3' }));
    finishBtn.on('pointerout', () => finishBtn.setStyle({ color: '#d9a86c' }));
    finishBtn.on('pointerdown', () => {
      const n = useNotebookStore.getState();
      const requiredFound =
        n.foundClues.includes('reassembled_photo') && n.foundClues.includes('matchbook_cannery');
      if (!requiredFound) {
        EventBus.emit('toast', {
          message: "You're not done here. Find the photo and the matchbook.",
          tone: 'warn',
        });
        return;
      }
      useGameStore.getState().completeChapter('ch1_inn');
      useGameStore.getState().setChapter('ch2_library');
      useGameStore.getState().setScene('ch2_library');
    });
  }

  private addVignette(w: number, h: number): void {
    const key = `vignette_${w}x${h}`;
    if (!this.textures.exists(key)) {
      const tex = this.textures.createCanvas(key, w, h);
      if (tex) {
        const ctx = tex.getContext();
        const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) / 4, w / 2, h / 2, Math.max(w, h));
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,0.88)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        tex.refresh();
      }
    }
    this.add.image(w / 2, h / 2, key).setDepth(40).setBlendMode(Phaser.BlendModes.MULTIPLY);
  }

  private addFilmGrain(w: number, h: number): void {
    const key = `grain_${w}x${h}`;
    if (!this.textures.exists(key)) {
      const tex = this.textures.createCanvas(key, w, h);
      if (tex) {
        const ctx = tex.getContext();
        const data = ctx.createImageData(w, h);
        for (let i = 0; i < data.data.length; i += 4) {
          const v = Math.random() * 255;
          data.data[i] = v;
          data.data[i + 1] = v;
          data.data[i + 2] = v;
          data.data[i + 3] = Math.random() * 22;
        }
        ctx.putImageData(data, 0, 0);
        tex.refresh();
      }
    }
    const grain = this.add.image(w / 2, h / 2, key).setDepth(45).setBlendMode(Phaser.BlendModes.OVERLAY).setAlpha(0.5);
    this.tweens.add({ targets: grain, x: { from: w / 2 - 4, to: w / 2 + 4 }, duration: 80, yoyo: true, repeat: -1 });
  }
}
