import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'boot' });
  }

  preload(): void {
    // No assets to load here — the boot scene's job is to set scale and hand off.
  }

  create(): void {
    this.scale.setGameSize(window.innerWidth, window.innerHeight);
    this.scene.start('preload');
  }
}
