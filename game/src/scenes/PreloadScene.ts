import Phaser from 'phaser';

/**
 * Generates placeholder textures procedurally so the build runs without any
 * binary assets. Real impl swaps these for hand-painted backgrounds.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'preload' });
  }

  preload(): void {
    this.makeFog();
    this.makeNoise();
    this.makeRain();
    this.makeRedDot();
  }

  create(): void {
    this.scene.start('chapter_router');
  }

  private makeFog(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x2a3640, 1);
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 60; i++) {
      g.fillStyle(0xffffff, Math.random() * 0.04 + 0.02);
      g.fillCircle(Math.random() * 256, Math.random() * 256, Math.random() * 60 + 30);
    }
    g.generateTexture('fog', 256, 256);
    g.destroy();
  }

  private makeNoise(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const v = Math.random();
        if (v > 0.97) g.fillStyle(0xffffff, 0.05).fillRect(x, y, 1, 1);
      }
    }
    g.generateTexture('noise', 64, 64);
    g.destroy();
  }

  private makeRain(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.lineStyle(1, 0xf1e7d3, 0.3);
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * 64;
      const y = Math.random() * 64;
      g.lineBetween(x, y, x + 2, y + 8);
    }
    g.generateTexture('rain', 64, 64);
    g.destroy();
  }

  private makeRedDot(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xb8413a, 1);
    g.fillCircle(8, 8, 6);
    g.lineStyle(2, 0xf1e7d3, 0.6);
    g.strokeCircle(8, 8, 7);
    g.generateTexture('red_dot', 16, 16);
    g.destroy();
  }
}
