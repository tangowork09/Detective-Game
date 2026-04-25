import { SceneBase } from './SceneBase';
import { useNotebookStore } from '@/state/notebookStore';
import { useInventoryStore } from '@/state/inventoryStore';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import {
  drawWallpaper,
  drawFloorBoards,
  drawWindow,
  drawRainOverWindow,
  drawNightCitySkyline,
  drawLetter,
  drawPhotoFrame,
  drawTrainTicket,
  drawRadiator,
  drawTelephone,
  drawDeskWithItems,
  drawDustMotes,
  radialGlow,
} from '@/illustrations/draw';

/**
 * Tutorial — 23 Bleecker St. apartment. Layered: wallpaper → floor → desk →
 * window with city view → light shaft → props → dust motes. Mouse-tilt parallax
 * gives the room depth as the cursor moves.
 */
export class Ch0_Apartment extends SceneBase {
  constructor() {
    super({ key: 'ch0_apartment_scene' });
  }

  create(): void {
    const { width, height } = this.scale;

    // BACK WALL — wallpaper
    const wall = drawWallpaper(this, width, height * 0.7);
    wall.setDepth(-50);
    this.addParallaxLayer(wall, 0.05);

    // FLOOR with perspective
    const floor = drawFloorBoards(this, width, height * 0.4);
    floor.setPosition(0, height * 0.6);
    floor.setDepth(-40);

    // CITY SKYLINE inside window viewport
    const cityW = 240;
    const cityH = 320;
    const city = drawNightCitySkyline(this, cityW, cityH);
    city.setPosition(width * 0.78 - cityW / 2, height * 0.28 - cityH / 2);
    city.setDepth(-30);

    // WINDOW frame on top of city
    const win = drawWindow(this, width * 0.78, height * 0.42, 240, 320);
    win.setDepth(-20);
    this.addParallaxLayer(win, 0.15);
    drawRainOverWindow(this, win, 240, 320, 1);

    // VOLUMETRIC LIGHT SHAFT from window
    this.addLightShaft(width * 0.78 - 40, height * 0.42 + 100, 320, 280, 0.10);

    // FLOOR LAMP POOL of light
    const floorPool = radialGlow(this, 320, 'rgba(217,168,108,0.18)', 'rgba(217,168,108,0)');
    floorPool.setPosition(width * 0.5, height * 0.78);
    floorPool.setDepth(-39);

    // DESK with photo + ticket
    const desk = drawDeskWithItems(this, width * 0.5, height * 0.66);
    desk.setDepth(-15);
    this.addParallaxLayer(desk, 0.25);

    // PHOTO FRAME on desk
    const photoFrame = drawPhotoFrame(this, width * 0.5, height * 0.55);
    photoFrame.setDepth(-10);
    photoFrame.setAngle(-2);

    // TRAIN TICKET on desk
    const ticket = drawTrainTicket(this, width * 0.62, height * 0.66);
    ticket.setAngle(8);
    ticket.setDepth(-9);

    // RADIATOR
    const radiator = drawRadiator(this, width * 0.16, height * 0.6);
    radiator.setDepth(-12);

    // TELEPHONE on wall
    const phone = drawTelephone(this, width * 0.88, height * 0.55);
    phone.setDepth(-10);
    this.addParallaxLayer(phone, 0.18);

    // LETTER on the floor by the door
    const letter = drawLetter(this, width * 0.32, height * 0.78);
    letter.setAngle(-12);
    letter.setDepth(-8);
    this.tweens.add({ targets: letter, y: height * 0.78 - 2, duration: 2200, yoyo: true, repeat: -1, ease: 'sine.inOut' });

    // DUST MOTES
    const motes = drawDustMotes(this, width, height, 22);
    motes.setDepth(20);
    motes.setBlendMode(Phaser.BlendModes.ADD);

    // VIGNETTE
    this.addVignette(width, height);

    // FILM GRAIN
    this.addFilmGrain(width, height);

    this.enableParallax();

    // ---------------- HOTSPOTS ----------------

    this.addHotspot({
      id: 'letter',
      x: width * 0.32,
      y: height * 0.78,
      width: 130,
      height: 80,
      label: 'A letter on the floor',
      onActivate: () => {
        useNotebookStore.getState().findClue('letter_clara');
        useInventoryStore.getState().add('letter_clara');
        this.tweens.add({ targets: letter, alpha: 0, scale: 0.7, duration: 400, onComplete: () => letter.destroy() });
        this.emitDialogue('intro_letter');
      },
      oneShot: true,
    });

    this.addHotspot({
      id: 'photo',
      x: width * 0.5,
      y: height * 0.55,
      width: 110,
      height: 95,
      label: 'A framed photo',
      onActivate: () => {
        useNotebookStore.getState().findClue('photo_lighthouse');
        this.showExamine({
          title: "Clara at the Lighthouse",
          body: 'Last summer. She’s smiling at someone behind the camera.\n\nThat smile says she knows something the photographer doesn’t.',
          iconKey: 'photo',
        });
      },
      oneShot: true,
    });

    this.addHotspot({
      id: 'ticket',
      x: width * 0.62,
      y: height * 0.66,
      width: 100,
      height: 65,
      label: 'Train ticket',
      onActivate: () => {
        useNotebookStore.getState().findClue('train_ticket');
        useInventoryStore.getState().add('library_receipt');
        EventBus.emit('toast', { message: 'Train ticket — 8:14 from Penn.', tone: 'success' });
        this.tweens.add({ targets: ticket, alpha: 0, x: ticket.x + 60, duration: 400, onComplete: () => ticket.destroy() });
      },
      oneShot: true,
    });

    this.addHotspot({
      id: 'radiator',
      x: width * 0.16,
      y: height * 0.6,
      width: 140,
      height: 200,
      label: 'The radiator (broken)',
      onActivate: () => {
        const found = useNotebookStore.getState().foundClues;
        if (!found.includes('letter_clara')) {
          this.showExamine({
            title: 'The Radiator',
            body: 'Cold. Pipes silent. The cold is the kind that climbs your spine.\n\nThere’s something on the floor by the door.',
          });
          return;
        }
        EventBus.emit('puzzle:open', { puzzleId: 'pipe', chapterId: 'ch0_apartment' });
      },
    });

    this.addHotspot({
      id: 'phone',
      x: width * 0.88,
      y: height * 0.55,
      width: 110,
      height: 130,
      label: 'The phone',
      onActivate: () => {
        useNotebookStore.getState().findClue('static_call');
        EventBus.emit('toast', { message: 'A whisper through static…', tone: 'warn' });
        this.showExamine({
          title: 'The Telephone',
          body: 'You pick up. Static, then a woman’s voice — not Clara’s.\n\n"They saw the letter."\n\nClick.',
        });
      },
      oneShot: true,
    });

    // ---------------- PROGRESSION ----------------

    const offSolved = EventBus.on('puzzle:solved', ({ puzzleId }) => {
      if (puzzleId !== 'pipe') return;
      EventBus.emit('toast', { message: 'The pipes hiss. Heat returns. So does the rain.', tone: 'success' });
      this.cameras.main.flash(600, 217, 168, 108);
      this.cameras.main.fade(900, 6, 10, 12);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        useGameStore.getState().completeChapter('ch0_apartment');
        useGameStore.getState().setChapter('ch1_inn');
        useGameStore.getState().setScene('ch1_inn');
      });
    });

    this.events.on('shutdown', () => {
      offSolved();
    });

    // Title plate
    this.add
      .text(width / 2, height * 0.06, '23 BLEECKER ST. — MORNING.', {
        fontFamily: 'Bebas Neue, sans-serif',
        fontSize: '20px',
        color: '#d9a86c',
      })
      .setOrigin(0.5, 0)
      .setAlpha(0)
      .setDepth(50);
    this.tweens.add({
      targets: this.children.list[this.children.list.length - 1],
      alpha: 0.9,
      duration: 1400,
      ease: 'sine.inOut',
    });

    this.scale.on('resize', () => this.scene.restart());
  }

  private addVignette(w: number, h: number): void {
    const key = `vignette_${w}x${h}`;
    if (!this.textures.exists(key)) {
      const tex = this.textures.createCanvas(key, w, h);
      if (tex) {
        const ctx = tex.getContext();
        const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) / 4, w / 2, h / 2, Math.max(w, h));
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,0.85)');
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
