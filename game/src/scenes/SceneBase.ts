import Phaser from 'phaser';
import { EventBus } from '@/core/EventBus';
import { createHotspotRing } from '@/illustrations/draw';

/**
 * Helpers shared by all chapter scenes — rich hotspots with pulse + label,
 * mouse-tilt parallax for depth, examine close-ups, light-shaft volumetrics.
 */

export interface HotspotConfig {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  onActivate: () => void;
  oneShot?: boolean;
}

export interface ParallaxLayer {
  obj: Phaser.GameObjects.Container | Phaser.GameObjects.Image | Phaser.GameObjects.GameObject;
  /** 0 = static (back), 1 = full mouse follow (front) */
  factor: number;
}

export class SceneBase extends Phaser.Scene {
  protected hotspots: Phaser.GameObjects.Zone[] = [];
  protected parallax: ParallaxLayer[] = [];
  private parallaxBase = new Map<Phaser.GameObjects.GameObject, { x: number; y: number }>();

  protected addParallaxLayer(
    obj: Phaser.GameObjects.Container | Phaser.GameObjects.Image,
    factor: number
  ): void {
    this.parallax.push({ obj, factor });
    this.parallaxBase.set(obj, { x: (obj as Phaser.GameObjects.Container).x, y: (obj as Phaser.GameObjects.Container).y });
  }

  protected enableParallax(): void {
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const { width, height } = this.scale;
      const cx = (p.x - width / 2) / (width / 2);
      const cy = (p.y - height / 2) / (height / 2);
      for (const { obj, factor } of this.parallax) {
        const base = this.parallaxBase.get(obj);
        if (!base) continue;
        const o = obj as Phaser.GameObjects.Container;
        o.x = base.x - cx * 18 * factor;
        o.y = base.y - cy * 10 * factor;
      }
    });
  }

  protected addHotspot(cfg: HotspotConfig): Phaser.GameObjects.Zone {
    const zone = this.add
      .zone(cfg.x, cfg.y, cfg.width, cfg.height)
      .setRectangleDropZone(cfg.width, cfg.height)
      .setInteractive({ useHandCursor: true });

    const ringCtl = createHotspotRing(this, cfg.x, cfg.y, cfg.width, cfg.height);
    ringCtl.ring.setVisible(false);

    const label = this.add
      .text(cfg.x, cfg.y - cfg.height / 2 - 14, cfg.label, {
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: '12px',
        color: '#f1e7d3',
        backgroundColor: '#0b1418ee',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(16)
      .setVisible(false);

    zone.on('pointerover', () => {
      ringCtl.setActive(true);
      ringCtl.ring.setVisible(true);
      label.setVisible(true);
    });
    zone.on('pointerout', () => {
      ringCtl.setActive(false);
      ringCtl.ring.setVisible(false);
      label.setVisible(false);
    });
    zone.on('pointerdown', () => {
      cfg.onActivate();
      if (cfg.oneShot) {
        zone.disableInteractive();
        ringCtl.ring.destroy();
        label.destroy();
      }
    });

    this.hotspots.push(zone);
    return zone;
  }

  /** Light-shaft beam from a window — adds gentle depth. */
  protected addLightShaft(x: number, y: number, w: number, h: number, opacity = 0.12): Phaser.GameObjects.Image {
    const key = `shaft_${w}x${h}_${opacity}`;
    if (!this.textures.exists(key)) {
      const tex = this.textures.createCanvas(key, w, h);
      if (tex) {
        const ctx = tex.getContext();
        const g = ctx.createLinearGradient(w / 2, 0, w / 2, h);
        g.addColorStop(0, `rgba(217,168,108,${opacity})`);
        g.addColorStop(1, 'rgba(217,168,108,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(w * 0.4, 0);
        ctx.lineTo(w * 0.6, 0);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        tex.refresh();
      }
    }
    const shaft = this.add.image(x, y, key).setOrigin(0.5, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(2);
    this.tweens.add({ targets: shaft, alpha: { from: 0.7, to: 1 }, duration: 4500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    return shaft;
  }

  /** Triggers React-side ExamineView with rich content. */
  protected showExamine(content: { title: string; body: string; clueId?: string; itemId?: string; iconKey?: string }): void {
    EventBus.emit('examine:open', content);
  }

  protected emitDialogue(nodeId: string): void {
    EventBus.emit('dialogue:start', { nodeId });
  }

  protected emitPuzzle(puzzleId: string, chapterId: string): void {
    EventBus.emit('puzzle:open', { puzzleId, chapterId });
  }

  /**
   * Wraps an existing visual container with a tooltip-bearing hotspot zone
   * the same size as its bounds. Saves repeating add-rect-then-zone code.
   */
  protected addHotspotZone(
    target: Phaser.GameObjects.Container,
    label: string,
    onActivate: () => void,
    width = 100,
    height = 100
  ): Phaser.GameObjects.Zone {
    return this.addHotspot({
      id: `hs_${Math.random().toString(36).slice(2)}`,
      x: target.x,
      y: target.y,
      width: target.getBounds?.().width || width,
      height: target.getBounds?.().height || height,
      label,
      onActivate,
    });
  }

  protected titlePlate(text: string): void {
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height * 0.06, text, {
      fontFamily: 'Bebas Neue',
      fontSize: '20px',
      color: '#d9a86c',
    }).setOrigin(0.5, 0).setAlpha(0).setDepth(50);
    this.tweens.add({ targets: t, alpha: 0.9, duration: 1400 });
  }

  protected continueButton(w: number, h: number, label: string, onClick: () => void): Phaser.GameObjects.Text {
    const btn = this.add.text(w - 16, h - 16, label, {
      fontFamily: 'Bebas Neue',
      fontSize: '18px',
      color: '#d9a86c',
      backgroundColor: '#0b1418cc',
      padding: { x: 10, y: 8 },
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true }).setDepth(50);
    btn.on('pointerover', () => btn.setStyle({ color: '#f1e7d3' }));
    btn.on('pointerout', () => btn.setStyle({ color: '#d9a86c' }));
    btn.on('pointerdown', onClick);
    return btn;
  }
}
