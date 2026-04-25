import Phaser from 'phaser';

/**
 * Shared atmosphere helpers — vignette, film grain, title plate, continue
 * button, container hotspot wiring. Every chapter calls these.
 */

export function addAtmosphere(scene: Phaser.Scene, w: number, h: number): void {
  addVignette(scene, w, h);
  addFilmGrain(scene, w, h);
}

export function addVignette(scene: Phaser.Scene, w: number, h: number): void {
  const key = `vignette_${w}x${h}`;
  if (!scene.textures.exists(key)) {
    const tex = scene.textures.createCanvas(key, w, h);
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
  scene.add.image(w / 2, h / 2, key).setDepth(40).setBlendMode(Phaser.BlendModes.MULTIPLY);
}

export function addFilmGrain(scene: Phaser.Scene, w: number, h: number): void {
  const key = `grain_${w}x${h}`;
  if (!scene.textures.exists(key)) {
    const tex = scene.textures.createCanvas(key, w, h);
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
  const grain = scene.add.image(w / 2, h / 2, key).setDepth(45).setBlendMode(Phaser.BlendModes.OVERLAY).setAlpha(0.5);
  scene.tweens.add({ targets: grain, x: { from: w / 2 - 4, to: w / 2 + 4 }, duration: 80, yoyo: true, repeat: -1 });
}
