import Phaser from 'phaser';

/**
 * Procedural illustration kit — every prop in the world is drawn from
 * primitives + gradients into Phaser.GameObjects.Container so the game ships
 * with zero binary art. Each helper returns a Container so the scene can
 * position it as one unit.
 */

export type DrawCtx = Phaser.Scene;

/** Soft drop shadow under any container. */
export function addDropShadow(scene: Phaser.Scene, target: Phaser.GameObjects.Container, w: number, h: number, opacity = 0.45): void {
  const shadow = scene.add.ellipse(0, h / 2 + 6, w * 1.05, 10, 0x000000, opacity);
  shadow.setDepth(-1);
  target.addAt(shadow, 0);
}

/** Multi-stop gradient rectangle via a tiny dynamic texture. */
export function gradientRect(
  scene: Phaser.Scene,
  w: number,
  h: number,
  stops: { offset: number; color: string }[],
  vertical = true
): Phaser.GameObjects.Image {
  const key = `grad_${w}x${h}_${stops.map((s) => `${s.offset}:${s.color}`).join('_')}_${vertical ? 'v' : 'h'}`;
  if (!scene.textures.exists(key)) {
    const tex = scene.textures.createCanvas(key, Math.max(2, Math.round(w)), Math.max(2, Math.round(h)));
    if (tex) {
      const ctx = tex.getContext();
      const grad = vertical ? ctx.createLinearGradient(0, 0, 0, h) : ctx.createLinearGradient(0, 0, w, 0);
      stops.forEach((s) => grad.addColorStop(s.offset, s.color));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      tex.refresh();
    }
  }
  return scene.add.image(0, 0, key).setOrigin(0.5);
}

/** Radial gradient blob (lamp glow, light pool). */
export function radialGlow(
  scene: Phaser.Scene,
  diameter: number,
  innerColor: string,
  outerColor: string
): Phaser.GameObjects.Image {
  const key = `glow_${diameter}_${innerColor}_${outerColor}`;
  if (!scene.textures.exists(key)) {
    const tex = scene.textures.createCanvas(key, diameter, diameter);
    if (tex) {
      const ctx = tex.getContext();
      const r = diameter / 2;
      const grad = ctx.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0, innerColor);
      grad.addColorStop(1, outerColor);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, diameter, diameter);
      tex.refresh();
    }
  }
  return scene.add.image(0, 0, key).setOrigin(0.5);
}

/** Volumetric god-ray cone behind a window. */
export function godRay(scene: Phaser.Scene, w: number, h: number, color = 'rgba(217,168,108,0.10)'): Phaser.GameObjects.Image {
  const key = `ray_${w}x${h}_${color}`;
  if (!scene.textures.exists(key)) {
    const tex = scene.textures.createCanvas(key, w, h);
    if (tex) {
      const ctx = tex.getContext();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      tex.refresh();
    }
  }
  return scene.add.image(0, 0, key).setOrigin(0.5);
}

// ---------------------------- BACKGROUND ELEMENTS ----------------------------

export function drawNightCitySkyline(scene: Phaser.Scene, w: number, h: number): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0);
  // sky gradient
  const sky = gradientRect(scene, w, h, [
    { offset: 0, color: '#0e1a22' },
    { offset: 0.5, color: '#162028' },
    { offset: 1, color: '#0a1318' },
  ]);
  sky.setDisplaySize(w, h);
  sky.setPosition(w / 2, h / 2);
  container.add(sky);

  // distant building silhouettes (back layer)
  const back = scene.add.graphics();
  back.fillStyle(0x070d11, 1);
  for (let x = 0; x <= w; x += 22) {
    const bh = 60 + ((x * 73) % 110);
    back.fillRect(x, h - bh, 18, bh);
  }
  // windows
  back.fillStyle(0xd9a86c, 0.18);
  for (let x = 0; x <= w; x += 22) {
    const bh = 60 + ((x * 73) % 110);
    for (let wy = h - bh + 10; wy < h - 10; wy += 12) {
      if (((x + wy) * 17) % 7 < 2) back.fillRect(x + 4, wy, 4, 5);
    }
  }
  container.add(back);

  // closer buildings (front layer)
  const front = scene.add.graphics();
  front.fillStyle(0x040709, 1);
  for (let x = -10; x <= w + 10; x += 36) {
    const bh = 90 + ((x * 53) % 160);
    front.fillRect(x, h - bh, 30, bh);
  }
  front.fillStyle(0xd9a86c, 0.28);
  for (let x = -10; x <= w + 10; x += 36) {
    const bh = 90 + ((x * 53) % 160);
    for (let wy = h - bh + 14; wy < h - 14; wy += 14) {
      if (((x + wy) * 23) % 9 < 3) front.fillRect(x + 6, wy, 5, 6);
    }
  }
  container.add(front);

  return container;
}

export function drawWindow(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  view: Phaser.GameObjects.Container | null = null
): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);

  // Frame outer
  const outer = scene.add.rectangle(0, 0, w + 16, h + 16, 0x2a1a12).setStrokeStyle(2, 0x3a2a1c);
  c.add(outer);

  // Glass background — distant view (city) or sky
  const glass = scene.add.rectangle(0, 0, w, h, 0x0a131a, 1);
  c.add(glass);

  // If a view container provided, mask it into the window
  if (view) {
    const mask = scene.make.graphics({});
    mask.fillStyle(0xffffff);
    mask.fillRect(x - w / 2, y - h / 2, w, h);
    view.setMask(mask.createGeometryMask());
    c.add(view);
  }

  // Mullions (cross-bar)
  const mullion = scene.add.graphics();
  mullion.lineStyle(3, 0x2a1a12, 1);
  mullion.lineBetween(0, -h / 2, 0, h / 2);
  mullion.lineBetween(-w / 2, 0, w / 2, 0);
  c.add(mullion);

  // Subtle reflection highlight diagonal
  const refl = scene.add.graphics();
  refl.fillStyle(0xf1e7d3, 0.05);
  refl.fillTriangle(-w / 2, -h / 2, w / 4, -h / 2, -w / 2, h / 4);
  c.add(refl);

  // Inner shadow vignette
  const vign = scene.add.graphics();
  vign.lineStyle(8, 0x000000, 0.45);
  vign.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
  c.add(vign);

  return c;
}

export function drawRainOverWindow(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  w: number,
  h: number,
  density = 1
): Phaser.GameObjects.TileSprite {
  if (!scene.textures.exists('rain_streaks')) {
    const tex = scene.textures.createCanvas('rain_streaks', 128, 128);
    if (tex) {
      const ctx = tex.getContext();
      ctx.strokeStyle = 'rgba(241,231,211,0.35)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 26; i++) {
        const sx = Math.random() * 128;
        const sy = Math.random() * 128;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 2, sy + 14);
        ctx.stroke();
      }
      // raindrop dots
      ctx.fillStyle = 'rgba(241,231,211,0.18)';
      for (let i = 0; i < 18; i++) {
        ctx.fillRect(Math.random() * 128, Math.random() * 128, 1, 1);
      }
      tex.refresh();
    }
  }
  const ts = scene.add.tileSprite(0, 0, w, h, 'rain_streaks').setAlpha(0.6 * density);
  parent.add(ts);
  scene.tweens.add({ targets: ts, tilePositionY: { from: 0, to: 1024 }, duration: 2400, repeat: -1 });
  scene.tweens.add({ targets: ts, tilePositionX: { from: 0, to: 60 }, duration: 7000, repeat: -1, yoyo: true });
  return ts;
}

export function drawWoodPanelWall(scene: Phaser.Scene, w: number, h: number): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0);
  // base gradient
  const base = gradientRect(scene, w, h, [
    { offset: 0, color: '#2a1d14' },
    { offset: 0.5, color: '#1f160f' },
    { offset: 1, color: '#16100b' },
  ]);
  base.setDisplaySize(w, h);
  base.setPosition(w / 2, h / 2);
  c.add(base);

  // vertical plank lines
  const planks = scene.add.graphics();
  planks.lineStyle(1, 0x000000, 0.55);
  const plankWidth = 84;
  for (let x = 0; x < w; x += plankWidth) {
    planks.lineBetween(x, 0, x, h);
    // grain darker streak
    planks.lineStyle(1, 0x2a1d14, 0.6);
    planks.lineBetween(x + 18, 0, x + 18, h);
    planks.lineStyle(1, 0x000000, 0.55);
  }
  c.add(planks);

  // chair-rail (horizontal molding)
  const railY = h * 0.62;
  const rail = scene.add.graphics();
  rail.fillStyle(0x3a281b, 1);
  rail.fillRect(0, railY, w, 6);
  rail.fillStyle(0x000000, 0.4);
  rail.fillRect(0, railY + 6, w, 2);
  c.add(rail);

  // grime / vignette
  const vign = scene.add.graphics();
  vign.fillStyle(0x000000, 0.35);
  vign.fillRect(0, 0, w, 30);
  vign.fillRect(0, h - 30, w, 30);
  c.add(vign);

  return c;
}

export function drawWallpaper(scene: Phaser.Scene, w: number, h: number, hue = 0x1a2226): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0);
  const base = scene.add.rectangle(w / 2, h / 2, w, h, hue);
  c.add(base);
  // damask repeating pattern
  const pattern = scene.add.graphics();
  pattern.fillStyle(0x000000, 0.35);
  for (let y = 0; y < h; y += 36) {
    for (let x = 0; x < w; x += 36) {
      const ox = (y / 36) % 2 === 0 ? 0 : 18;
      pattern.fillCircle(x + ox, y, 2);
      pattern.lineStyle(1, 0x000000, 0.25);
      pattern.strokeRect(x + ox - 7, y - 7, 14, 14);
    }
  }
  c.add(pattern);
  // subtle stain
  const stain = scene.add.graphics();
  stain.fillStyle(0x000000, 0.18);
  stain.fillCircle(w * 0.18, h * 0.30, 80);
  stain.fillCircle(w * 0.82, h * 0.65, 110);
  c.add(stain);
  return c;
}

export function drawFloorBoards(scene: Phaser.Scene, w: number, h: number): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0);
  const base = gradientRect(scene, w, h, [
    { offset: 0, color: '#241910' },
    { offset: 1, color: '#0c0805' },
  ]);
  base.setDisplaySize(w, h);
  base.setPosition(w / 2, h / 2);
  c.add(base);

  // perspective lines
  const persp = scene.add.graphics();
  persp.lineStyle(1, 0x000000, 0.6);
  for (let x = -w * 0.5; x <= w * 1.5; x += 70) {
    persp.lineBetween(x, 0, w / 2 + (x - w / 2) * 0.45, h);
  }
  // horizontal plank breaks
  persp.lineStyle(1, 0x000000, 0.4);
  for (let y = 14; y < h; y += 30) {
    persp.lineBetween(0, y, w, y);
  }
  c.add(persp);

  // ambient floor highlight near windows
  const hl = radialGlow(scene, 360, 'rgba(217,168,108,0.08)', 'rgba(0,0,0,0)');
  hl.setPosition(w * 0.78, h * 0.4);
  c.add(hl);

  return c;
}

// ---------------------------- PROPS ----------------------------

export function drawLetter(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  c.setSize(120, 70);
  // shadow
  const shadow = scene.add.ellipse(2, 32, 130, 12, 0x000000, 0.5);
  c.add(shadow);
  // envelope
  const env = scene.add.rectangle(0, 0, 120, 70, 0xf1e7d3).setStrokeStyle(1, 0xa49677);
  c.add(env);
  // flap shadow
  const flap = scene.add.graphics();
  flap.fillStyle(0xd9c89d, 1);
  flap.fillTriangle(-60, -35, 60, -35, 0, 5);
  flap.lineStyle(1, 0xa49677, 1);
  flap.strokeTriangle(-60, -35, 60, -35, 0, 5);
  c.add(flap);
  // wax seal
  const seal = scene.add.circle(0, 5, 8, 0xb8413a).setStrokeStyle(1, 0x000000, 0.4);
  c.add(seal);
  // address ink
  const lines = scene.add.graphics();
  lines.lineStyle(1, 0x1a2226, 0.7);
  lines.lineBetween(-44, 18, 24, 18);
  lines.lineBetween(-44, 24, 18, 24);
  c.add(lines);
  // postmark
  const stamp = scene.add.graphics();
  stamp.lineStyle(1, 0xb8413a, 0.7);
  stamp.strokeCircle(38, -18, 14);
  c.add(stamp);
  return c;
}

export function drawPhotoFrame(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  // shadow
  c.add(scene.add.rectangle(2, 4, 100, 84, 0x000000, 0.45));
  // gold frame
  const frame = scene.add.rectangle(0, 0, 96, 80, 0xb8843a).setStrokeStyle(2, 0x6e4a1c);
  c.add(frame);
  // matte
  c.add(scene.add.rectangle(0, 0, 80, 64, 0x0d1418));
  // photo content — silhouette of two figures by lighthouse
  const g = scene.add.graphics();
  g.fillStyle(0x162028, 1);
  g.fillRect(-40, -32, 80, 64);
  // sky
  const sky = gradientRect(scene, 80, 50, [
    { offset: 0, color: '#3a4a55' },
    { offset: 1, color: '#1a2632' },
  ]);
  sky.setDisplaySize(80, 50);
  sky.setPosition(0, -7);
  c.add(sky);
  // sea
  const sea = scene.add.rectangle(0, 22, 80, 14, 0x0e1a20);
  c.add(sea);
  // lighthouse silhouette
  g.fillStyle(0x000000, 1);
  g.fillRect(-6, -10, 4, 20);
  g.fillTriangle(-10, -10, 10, -10, 0, -16);
  g.fillCircle(0, -12, 3);
  // figures
  g.fillStyle(0x000000, 1);
  g.fillRect(-22, 6, 6, 14);
  g.fillCircle(-19, 4, 3);
  g.fillRect(14, 8, 6, 12);
  g.fillCircle(17, 6, 3);
  c.add(g);
  // glass shine
  const shine = scene.add.graphics();
  shine.fillStyle(0xf1e7d3, 0.10);
  shine.fillTriangle(-40, -32, -10, -32, -40, 0);
  c.add(shine);
  return c;
}

export function drawTrainTicket(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  c.add(scene.add.rectangle(2, 4, 96, 56, 0x000000, 0.5));
  const card = scene.add.rectangle(0, 0, 96, 56, 0xf1e7d3).setStrokeStyle(1, 0x8a7a55);
  c.add(card);
  // perforation
  const perf = scene.add.graphics();
  perf.fillStyle(0x000000, 0.6);
  for (let dy = -22; dy <= 22; dy += 5) perf.fillCircle(-30, dy, 1);
  c.add(perf);
  // text bars
  const bars = scene.add.graphics();
  bars.fillStyle(0x1a2226, 0.85);
  bars.fillRect(-24, -16, 50, 4);
  bars.fillStyle(0x1a2226, 0.6);
  bars.fillRect(-24, -8, 38, 2);
  bars.fillRect(-24, -2, 44, 2);
  bars.fillStyle(0xb8413a, 0.9);
  bars.fillRect(-24, 8, 30, 4);
  c.add(bars);
  // stamp
  const stamp = scene.add.graphics();
  stamp.lineStyle(1.5, 0xb8413a, 0.8);
  stamp.strokeCircle(28, 12, 10);
  c.add(stamp);
  return c;
}

export function drawRadiator(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  // floor shadow
  c.add(scene.add.ellipse(0, 92, 120, 14, 0x000000, 0.55));
  // back panel
  const back = gradientRect(scene, 110, 180, [
    { offset: 0, color: '#5b6d75' },
    { offset: 0.5, color: '#3a4850' },
    { offset: 1, color: '#1f2a32' },
  ]);
  back.setDisplaySize(110, 180);
  back.setPosition(0, 0);
  c.add(back);
  // ribs
  const ribs = scene.add.graphics();
  for (let rx = -42; rx <= 42; rx += 14) {
    ribs.fillStyle(0x556872, 1);
    ribs.fillRoundedRect(rx, -82, 10, 164, 4);
    ribs.fillStyle(0x000000, 0.35);
    ribs.fillRect(rx + 8, -82, 2, 164);
    ribs.fillStyle(0xc9d6db, 0.18);
    ribs.fillRect(rx + 1, -82, 2, 164);
  }
  c.add(ribs);
  // top valve
  const valve = scene.add.graphics();
  valve.fillStyle(0xb8843a, 1);
  valve.fillCircle(-40, -90, 8);
  valve.lineStyle(1, 0x000000, 0.5);
  valve.strokeCircle(-40, -90, 8);
  c.add(valve);
  // pipe to wall
  const pipe = scene.add.rectangle(48, 60, 8, 50, 0x3a2a1c).setStrokeStyle(1, 0x000000);
  c.add(pipe);
  // rust patches
  const rust = scene.add.graphics();
  rust.fillStyle(0x6e3a1f, 0.6);
  rust.fillEllipse(-30, 60, 20, 8);
  rust.fillEllipse(20, -30, 14, 6);
  c.add(rust);
  return c;
}

export function drawTelephone(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  c.add(scene.add.ellipse(2, 60, 110, 12, 0x000000, 0.45));
  // base box
  const box = scene.add.graphics();
  box.fillStyle(0x1a1410, 1);
  box.fillRoundedRect(-40, -50, 80, 90, 6);
  box.lineStyle(2, 0x000000, 0.7);
  box.strokeRoundedRect(-40, -50, 80, 90, 6);
  c.add(box);
  // dial face
  const dial = scene.add.graphics();
  dial.fillStyle(0xf1e7d3, 1);
  dial.fillCircle(0, -10, 22);
  dial.lineStyle(2, 0x1a1410, 1);
  dial.strokeCircle(0, -10, 22);
  // dial holes
  for (let i = 0; i < 10; i++) {
    const a = (-Math.PI / 2) + (i / 10) * Math.PI * 2 * 0.85;
    const dx = Math.cos(a) * 14;
    const dy = -10 + Math.sin(a) * 14;
    dial.fillStyle(0x1a1410, 1);
    dial.fillCircle(dx, dy, 2.4);
  }
  c.add(dial);
  // receiver
  const rec = scene.add.graphics();
  rec.fillStyle(0x000000, 1);
  rec.fillRoundedRect(-46, -68, 92, 10, 4);
  rec.fillStyle(0x1a1410, 1);
  rec.fillCircle(-44, -63, 10);
  rec.fillCircle(44, -63, 10);
  c.add(rec);
  // cord
  const cord = scene.add.graphics();
  cord.lineStyle(2, 0x1a1410, 1);
  cord.beginPath();
  cord.moveTo(-46, -58);
  for (let cy = -50; cy <= 30; cy += 6) {
    cord.lineTo(-50 + Math.sin(cy * 0.6) * 4, cy);
  }
  cord.strokePath();
  c.add(cord);
  return c;
}

export function drawPainting(scene: Phaser.Scene, x: number, y: number, w = 200, h = 240): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  c.add(scene.add.rectangle(4, 8, w + 4, h + 4, 0x000000, 0.55));
  // ornate frame
  const frame = scene.add.graphics();
  frame.fillStyle(0xb8843a, 1);
  frame.fillRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16);
  frame.fillStyle(0x6e4a1c, 1);
  frame.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
  c.add(frame);
  // canvas
  const canvas = gradientRect(scene, w, h, [
    { offset: 0, color: '#3b3024' },
    { offset: 0.5, color: '#2a2218' },
    { offset: 1, color: '#16110a' },
  ]);
  canvas.setDisplaySize(w, h);
  canvas.setPosition(0, 0);
  c.add(canvas);
  // brush impression — abstract harbor
  const paint = scene.add.graphics();
  paint.fillStyle(0x4a3a2a, 0.7);
  paint.fillRect(-w / 2 + 10, h / 4, w - 20, h / 4 - 10);
  paint.fillStyle(0x2a3640, 0.8);
  paint.fillRect(-w / 2 + 10, h / 2 - 10, w - 20, 8);
  paint.fillStyle(0xd9a86c, 0.5);
  paint.fillCircle(20, -h / 4, 14);
  c.add(paint);
  // glass reflection
  const refl = scene.add.graphics();
  refl.fillStyle(0xf1e7d3, 0.08);
  refl.fillTriangle(-w / 2, -h / 2, w / 4, -h / 2, -w / 2, h / 6);
  c.add(refl);
  return c;
}

export function drawMatchbook(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  c.add(scene.add.ellipse(2, 22, 70, 8, 0x000000, 0.5));
  const cover = scene.add.graphics();
  cover.fillStyle(0x884a2e, 1);
  cover.fillRoundedRect(-30, -18, 60, 36, 3);
  cover.lineStyle(1, 0xd9a86c, 1);
  cover.strokeRoundedRect(-30, -18, 60, 36, 3);
  c.add(cover);
  // Cannery stamp
  const stamp = scene.add.graphics();
  stamp.fillStyle(0xd9a86c, 1);
  stamp.fillRect(-22, -8, 44, 4);
  stamp.fillStyle(0xf1e7d3, 0.7);
  stamp.fillRect(-22, 0, 36, 2);
  stamp.fillRect(-22, 4, 30, 2);
  c.add(stamp);
  // strike strip
  const strike = scene.add.graphics();
  strike.fillStyle(0x1a1410, 1);
  strike.fillRect(-30, 12, 60, 4);
  c.add(strike);
  return c;
}

export function drawReceipt(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  c.setAngle(-3);
  c.add(scene.add.rectangle(2, 4, 92, 56, 0x000000, 0.45));
  const paper = scene.add.rectangle(0, 0, 92, 56, 0xf1e7d3).setStrokeStyle(1, 0xa49677);
  c.add(paper);
  // typed lines
  const g = scene.add.graphics();
  g.fillStyle(0x1a2226, 0.8);
  g.fillRect(-32, -18, 26, 3);
  g.fillStyle(0x1a2226, 0.6);
  for (let i = 0; i < 4; i++) {
    g.fillRect(-32, -10 + i * 6, 50 - i * 6, 2);
  }
  g.fillStyle(0xb8413a, 0.85);
  g.fillRect(8, 10, 28, 6);
  c.add(g);
  return c;
}

export function drawTornPhotoOnFloor(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  c.add(scene.add.ellipse(0, 18, 120, 8, 0x000000, 0.4));
  // half A
  const a = scene.add.graphics();
  a.fillStyle(0xf1e7d3, 1);
  a.fillTriangle(-50, -20, 6, -20, -50, 20);
  a.fillTriangle(-50, 20, 6, -20, -8, 14);
  // tear edge
  a.lineStyle(2, 0xa49677, 1);
  a.beginPath();
  a.moveTo(6, -20);
  for (let yy = -16; yy <= 14; yy += 4) {
    a.lineTo(6 + (yy % 8 === 0 ? -3 : 3), yy);
  }
  a.strokePath();
  c.add(a);
  // half B
  const b = scene.add.graphics();
  b.fillStyle(0xf1e7d3, 1);
  b.fillRect(10, -20, 50, 40);
  c.add(b);
  // image hint — silhouettes
  const sil = scene.add.graphics();
  sil.fillStyle(0x162028, 1);
  for (let i = 0; i < 5; i++) {
    sil.fillCircle(-40 + i * 18, -4, 4);
    sil.fillRect(-43 + i * 18, -2, 6, 14);
  }
  c.add(sil);
  return c;
}

export function drawDoor(scene: Phaser.Scene, x: number, y: number, w = 100, h = 220): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  // jamb shadow
  c.add(scene.add.rectangle(0, 0, w + 14, h + 8, 0x000000, 0.5));
  const door = gradientRect(scene, w, h, [
    { offset: 0, color: '#3a2618' },
    { offset: 1, color: '#1a1009' },
  ]);
  door.setDisplaySize(w, h);
  door.setPosition(0, 0);
  c.add(door);
  // panels
  const panels = scene.add.graphics();
  panels.lineStyle(2, 0x000000, 0.65);
  panels.strokeRect(-w / 2 + 10, -h / 2 + 12, w - 20, h / 2 - 22);
  panels.strokeRect(-w / 2 + 10, 4, w - 20, h / 2 - 16);
  c.add(panels);
  // brass knob + plate
  const knob = scene.add.graphics();
  knob.fillStyle(0xb8843a, 1);
  knob.fillRect(w / 2 - 18, -8, 6, 22);
  knob.fillCircle(w / 2 - 22, 4, 5);
  c.add(knob);
  // light leak under door
  const leak = scene.add.graphics();
  leak.fillStyle(0xd9a86c, 0.18);
  leak.fillRect(-w / 2, h / 2 - 4, w, 4);
  c.add(leak);
  return c;
}

export function drawOilLamp(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  // glow halo
  const halo = radialGlow(scene, 240, 'rgba(217,168,108,0.35)', 'rgba(217,168,108,0)');
  halo.setPosition(0, 0);
  c.add(halo);
  // chimney
  const chim = scene.add.graphics();
  chim.fillStyle(0xf1e7d3, 0.18);
  chim.fillRoundedRect(-12, -36, 24, 28, 6);
  chim.lineStyle(1, 0xd9a86c, 0.5);
  chim.strokeRoundedRect(-12, -36, 24, 28, 6);
  c.add(chim);
  // flame
  const flame = scene.add.graphics();
  flame.fillStyle(0xd9a86c, 0.95);
  flame.fillEllipse(0, -22, 6, 12);
  flame.fillStyle(0xf1e7d3, 0.9);
  flame.fillEllipse(0, -24, 3, 6);
  c.add(flame);
  // base
  const base = scene.add.graphics();
  base.fillStyle(0x6e4a1c, 1);
  base.fillRect(-14, -8, 28, 6);
  base.fillStyle(0xb8843a, 1);
  base.fillTriangle(-16, -2, 16, -2, 0, 14);
  c.add(base);

  scene.tweens.add({
    targets: flame,
    alpha: { from: 0.85, to: 1 },
    scaleY: { from: 0.95, to: 1.08 },
    duration: 480,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });
  scene.tweens.add({ targets: halo, scale: { from: 0.95, to: 1.05 }, duration: 1700, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  return c;
}

export function drawDustMotes(scene: Phaser.Scene, w: number, h: number, count = 24): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0);
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 1 + Math.random() * 2;
    const dot = scene.add.circle(x, y, r, 0xd9a86c, 0.3 + Math.random() * 0.4);
    c.add(dot);
    scene.tweens.add({
      targets: dot,
      x: x + (Math.random() - 0.5) * 60,
      y: y + (Math.random() - 0.5) * 40,
      alpha: { from: 0.1, to: 0.6 },
      duration: 4000 + Math.random() * 4000,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });
  }
  return c;
}

export function drawDeskWithItems(scene: Phaser.Scene, x: number, y: number, w = 220, h = 60): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  c.add(scene.add.ellipse(4, h / 2 + 10, w + 30, 16, 0x000000, 0.5));
  // surface
  const top = gradientRect(scene, w, h, [
    { offset: 0, color: '#3a2818' },
    { offset: 1, color: '#1a1009' },
  ]);
  top.setDisplaySize(w, h);
  top.setPosition(0, 0);
  c.add(top);
  // legs
  const legs = scene.add.graphics();
  legs.fillStyle(0x16100a, 1);
  legs.fillRect(-w / 2 + 4, h / 2, 6, 60);
  legs.fillRect(w / 2 - 10, h / 2, 6, 60);
  c.add(legs);
  // edge highlight
  const edge = scene.add.graphics();
  edge.fillStyle(0xd9a86c, 0.18);
  edge.fillRect(-w / 2, -h / 2, w, 2);
  c.add(edge);
  return c;
}

// ---------------------------- HOTSPOT POLISH ----------------------------

/** Pulsing hotspot ring used by SceneBase. Returned tween can be killed. */
export function createHotspotRing(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number
): { ring: Phaser.GameObjects.Graphics; setActive: (b: boolean) => void } {
  const ring = scene.add.graphics({ x, y });
  let active = false;

  const draw = () => {
    ring.clear();
    if (!active) return;
    ring.lineStyle(2, 0xd9a86c, 0.9);
    ring.strokeRoundedRect(-w / 2, -h / 2, w, h, 6);
    ring.lineStyle(8, 0xd9a86c, 0.18);
    ring.strokeRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 8);
  };
  draw();
  ring.setDepth(15);
  scene.tweens.add({
    targets: ring,
    alpha: { from: 0.6, to: 1 },
    duration: 1100,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });
  return {
    ring,
    setActive: (b: boolean) => {
      active = b;
      draw();
    },
  };
}
