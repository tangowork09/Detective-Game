import Phaser from 'phaser';
import {
  drawDustMotes,
  drawFloorBoards,
  drawWoodPanelWall,
  drawWallpaper,
  drawWindow,
  drawRainOverWindow,
  drawDeskWithItems,
  drawOilLamp,
  radialGlow,
  gradientRect,
} from './draw';

/**
 * Larger scene-specific composition helpers — each builds the static set
 * dressing for one chapter (props, atmospherics, vignette).
 * Hotspot wiring still happens in the chapter scene.
 */

// ---------------- LIBRARY (Ch.2) ----------------

export function buildLibrary(scene: Phaser.Scene): {
  card_catalog: Phaser.GameObjects.Container;
  microfiche: Phaser.GameObjects.Container;
  globe: Phaser.GameObjects.Container;
  archive_door: Phaser.GameObjects.Container;
  shelf_book: Phaser.GameObjects.Container;
} {
  const { width, height } = scene.scale;
  const wallpaper = drawWallpaper(scene, width, height * 0.7, 0x1a160e);
  wallpaper.setDepth(-50);

  // bookshelves on back wall
  const back = scene.add.graphics().setDepth(-49);
  back.fillStyle(0x2a1d10, 1);
  back.fillRect(0, height * 0.05, width, height * 0.55);
  // shelves
  for (let y = height * 0.10; y < height * 0.6; y += 50) {
    back.fillStyle(0x4a3220, 1);
    back.fillRect(0, y, width, 6);
    // book spines
    for (let x = 8; x < width; x += 14) {
      const colorIx = (x + y) % 7;
      const bookColors = [0x6e3a1f, 0x1a3a4a, 0x4a3a1c, 0x6e2a2a, 0x2a4a1c, 0x4a1a4a, 0x1a1410];
      back.fillStyle(bookColors[colorIx]!, 0.85);
      const bh = 38 + (colorIx % 4) * 2;
      back.fillRect(x, y - bh, 12, bh);
    }
  }

  const floor = drawFloorBoards(scene, width, height * 0.4);
  floor.setPosition(0, height * 0.6);
  floor.setDepth(-40);

  // green-shaded reading lamp
  const lamp_glow = radialGlow(scene, 320, 'rgba(94,138,144,0.22)', 'rgba(94,138,144,0)');
  lamp_glow.setPosition(width * 0.5, height * 0.55);
  lamp_glow.setDepth(-39);

  // central reading desk
  const desk = drawDeskWithItems(scene, width * 0.5, height * 0.65, 320, 70);
  desk.setDepth(-15);

  // green lamp
  const lampStand = scene.add.graphics().setDepth(-12);
  lampStand.fillStyle(0x1a2226, 1);
  lampStand.fillRect(width * 0.5 - 4, height * 0.55, 8, 30);
  lampStand.fillStyle(0x2a4a3a, 1);
  lampStand.fillEllipse(width * 0.5, height * 0.52, 60, 18);
  // lamp light
  const lampLight = scene.add.circle(width * 0.5, height * 0.6, 6, 0xd9a86c, 0.9).setDepth(-11);
  scene.tweens.add({ targets: lampLight, alpha: { from: 0.7, to: 1 }, duration: 1200, yoyo: true, repeat: -1 });

  // CARD CATALOG (left)
  const card_catalog = scene.add.container(width * 0.18, height * 0.6);
  const cc = scene.add.graphics();
  cc.fillStyle(0x3a2618, 1);
  cc.fillRect(-60, -40, 120, 100);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      cc.fillStyle(0x6e4a2a, 1);
      cc.fillRect(-58 + c * 40, -38 + r * 25, 36, 21);
      cc.fillStyle(0xb8843a, 1);
      cc.fillCircle(-40 + c * 40, -28 + r * 25, 1.5);
    }
  }
  card_catalog.add(cc);
  card_catalog.setDepth(-10);

  // MICROFICHE READER (right)
  const microfiche = scene.add.container(width * 0.82, height * 0.55);
  const mf = scene.add.graphics();
  mf.fillStyle(0x2a3640, 1);
  mf.fillRect(-50, -40, 100, 80);
  mf.fillStyle(0xf1e7d3, 0.85);
  mf.fillRect(-40, -32, 80, 36);
  mf.fillStyle(0x1a2226, 1);
  mf.fillRect(-32, -24, 8, 24);
  mf.fillRect(-20, -24, 32, 4);
  mf.fillRect(-20, -16, 28, 3);
  mf.fillRect(-20, -10, 32, 3);
  mf.fillRect(16, -24, 8, 24);
  microfiche.add(mf);
  microfiche.setDepth(-10);

  // GLOBE (librarian's office)
  const globe = scene.add.container(width * 0.7, height * 0.5);
  const gl = scene.add.graphics();
  gl.fillStyle(0x6e4a1c, 1);
  gl.fillRect(-2, 30, 4, 30);
  gl.fillTriangle(-12, 60, 12, 60, 0, 50);
  // sphere
  gl.fillStyle(0x4a3a2a, 1);
  gl.fillCircle(0, 10, 28);
  // continents
  gl.fillStyle(0x6e8a3a, 1);
  gl.fillCircle(-8, 4, 6);
  gl.fillCircle(10, 14, 5);
  gl.fillCircle(2, -8, 4);
  // axis ring
  gl.lineStyle(2, 0xb8843a, 1);
  gl.strokeEllipse(0, 10, 64, 60);
  globe.add(gl);
  globe.setDepth(-10);

  // ARCHIVE DOOR
  const archive_door = scene.add.container(width * 0.92, height * 0.45);
  const ad = scene.add.graphics();
  ad.fillStyle(0x2a1810, 1);
  ad.fillRect(-50, -100, 100, 200);
  ad.lineStyle(2, 0x000000, 0.7);
  ad.strokeRect(-44, -94, 88, 188);
  // brass placard
  ad.fillStyle(0xb8843a, 1);
  ad.fillRect(-28, -10, 56, 18);
  ad.fillStyle(0x1a1410, 1);
  // padlock
  ad.fillStyle(0xb8843a, 1);
  ad.fillCircle(0, 30, 8);
  ad.fillRect(-8, 30, 16, 18);
  archive_door.add(ad);
  archive_door.setDepth(-10);

  // SHELF BOOK (Moby Dick) — easy to spot via highlighted spine
  const shelf_book = scene.add.container(width * 0.32, height * 0.20);
  const sb = scene.add.graphics();
  sb.fillStyle(0x6e2a2a, 1);
  sb.fillRect(-6, -32, 12, 64);
  sb.lineStyle(1, 0xd9a86c, 1);
  sb.strokeRect(-6, -32, 12, 64);
  sb.fillStyle(0xd9a86c, 1);
  sb.fillRect(-4, -8, 8, 2);
  shelf_book.add(sb);
  shelf_book.setDepth(-9);
  scene.tweens.add({ targets: shelf_book, y: height * 0.20 - 2, duration: 1800, yoyo: true, repeat: -1 });

  // dust + film
  const motes = drawDustMotes(scene, width, height, 20);
  motes.setDepth(20);
  motes.setBlendMode(Phaser.BlendModes.ADD);

  return { card_catalog, microfiche, globe, archive_door, shelf_book };
}

// ---------------- CANNERY (Ch.3) ----------------

export function buildCannery(scene: Phaser.Scene): {
  locker7: Phaser.GameObjects.Container;
  fox: Phaser.GameObjects.Container;
  garage_door: Phaser.GameObjects.Container;
} {
  const { width, height } = scene.scale;

  // back wall — corrugated steel + grime
  const wall = scene.add.graphics().setDepth(-50);
  for (let y = 0; y < height; y += 3) {
    wall.fillStyle(y % 6 === 0 ? 0x222a30 : 0x16191e, 1);
    wall.fillRect(0, y, width, 3);
  }
  // rust streaks
  const rust = scene.add.graphics().setDepth(-49);
  for (let i = 0; i < 12; i++) {
    rust.fillStyle(0x6e3a1f, 0.4);
    rust.fillRect(50 + i * (width / 12) + Math.random() * 30, 0, 6, height * 0.7);
  }

  const floor = drawFloorBoards(scene, width, height * 0.4);
  floor.setPosition(0, height * 0.6);
  floor.setDepth(-40);

  // hanging bulb
  const bulbX = width * 0.5;
  const bulbY = height * 0.18;
  const cord = scene.add.graphics().setDepth(-15);
  cord.lineStyle(1, 0x111111, 1);
  cord.lineBetween(bulbX, 0, bulbX, bulbY);
  const bulb = scene.add.circle(bulbX, bulbY, 8, 0xd9a86c, 0.95).setDepth(-14);
  scene.tweens.add({ targets: bulb, alpha: { from: 0.7, to: 1 }, scale: { from: 1, to: 1.05 }, duration: 350, yoyo: true, repeat: -1 });
  const bulbPool = radialGlow(scene, 420, 'rgba(217,168,108,0.18)', 'rgba(217,168,108,0)');
  bulbPool.setPosition(bulbX, bulbY + 100);
  bulbPool.setDepth(-39);

  // LOCKER ROW
  const lockerRow = scene.add.graphics().setDepth(-12);
  for (let i = 0; i < 8; i++) {
    const x = width * 0.2 + i * 60;
    lockerRow.fillStyle(i === 6 ? 0x4a3a1c : 0x2a3640, 1);
    lockerRow.fillRect(x - 25, height * 0.45, 50, 130);
    lockerRow.lineStyle(1, 0x000000, 0.7);
    lockerRow.strokeRect(x - 25, height * 0.45, 50, 130);
    // vent slits
    lockerRow.fillStyle(0x000000, 0.6);
    for (let v = 0; v < 5; v++) lockerRow.fillRect(x - 18, height * 0.5 + v * 5, 36, 1);
    lockerRow.fillStyle(0xf1e7d3, 0.7);
    lockerRow.fillCircle(x, height * 0.55, 2);
  }

  // LOCKER 7 (highlighted, interactive container)
  const locker7 = scene.add.container(width * 0.2 + 6 * 60, height * 0.5);
  const l7g = scene.add.graphics();
  l7g.lineStyle(2, 0xd9a86c, 1);
  l7g.strokeRect(-25, -5, 50, 130);
  l7g.fillStyle(0xd9a86c, 0.18);
  l7g.fillRect(-25, -5, 50, 130);
  l7g.fillStyle(0xd9a86c, 1);
  const l7label = scene.add.text(0, 18, '7', { fontFamily: 'Bebas Neue', fontSize: '18px', color: '#d9a86c' }).setOrigin(0.5);
  locker7.add([l7g, l7label]);
  locker7.setDepth(-11);

  // FOX (newsboy silhouette near pillar)
  const fox = scene.add.container(width * 0.85, height * 0.7);
  const fg = scene.add.graphics();
  fg.fillStyle(0x1a1410, 1);
  fg.fillRect(-8, -22, 16, 30);  // body
  fg.fillCircle(0, -28, 7);       // head
  fg.fillRect(-12, -10, 24, 4);   // arms
  // newsboy cap
  fg.fillStyle(0x2a3640, 1);
  fg.fillRect(-9, -34, 18, 4);
  fg.fillCircle(0, -34, 7);
  fox.add(fg);
  fox.setDepth(-10);

  // GARAGE DOOR (parking lot puzzle entry)
  const garage_door = scene.add.container(width * 0.08, height * 0.55);
  const gd = scene.add.graphics();
  gd.fillStyle(0x2a3640, 1);
  gd.fillRect(-50, -90, 100, 180);
  for (let i = 0; i < 6; i++) {
    gd.lineStyle(1, 0x000000, 0.7);
    gd.lineBetween(-50, -90 + i * 30, 50, -90 + i * 30);
  }
  // exit sign
  gd.fillStyle(0xb8413a, 1);
  gd.fillRect(-22, -100, 44, 14);
  garage_door.add(gd);
  const gdlabel = scene.add.text(0, -93, 'GARAGE', { fontFamily: 'Bebas Neue', fontSize: '12px', color: '#f1e7d3' }).setOrigin(0.5);
  garage_door.add(gdlabel);
  garage_door.setDepth(-10);

  // dripping pipes
  const pipes = scene.add.graphics().setDepth(-13);
  pipes.fillStyle(0x1a1410, 1);
  pipes.fillRect(0, height * 0.15, width, 14);
  for (let i = 0; i < 6; i++) {
    pipes.fillCircle((i + 0.5) * (width / 6), height * 0.22, 3);
  }

  // fog
  const fogTex = createFogTexture(scene);
  if (fogTex) {
    const fog = scene.add.tileSprite(width / 2, height * 0.85, width, 80, fogTex).setAlpha(0.45).setDepth(20).setBlendMode(Phaser.BlendModes.SCREEN);
    scene.tweens.add({ targets: fog, tilePositionX: { from: 0, to: 200 }, duration: 14000, repeat: -1 });
  }

  return { locker7, fox, garage_door };
}

// ---------------- GALA / MANOR (Ch.4) ----------------

export function buildGala(scene: Phaser.Scene): {
  chess: Phaser.GameObjects.Container;
  portrait: Phaser.GameObjects.Container;
  guestbook: Phaser.GameObjects.Container;
  guard: Phaser.GameObjects.Container;
} {
  const { width, height } = scene.scale;
  const wall = drawWallpaper(scene, width, height * 0.7, 0x2a1a14);
  wall.setDepth(-50);

  // wainscoting
  const wains = scene.add.graphics().setDepth(-49);
  wains.fillStyle(0x3a2618, 1);
  wains.fillRect(0, height * 0.45, width, 4);
  wains.fillStyle(0x4a3220, 1);
  wains.fillRect(0, height * 0.45, width, height * 0.15);

  // marble floor
  const floor = scene.add.graphics().setDepth(-40);
  for (let y = height * 0.6; y < height; y += 30) {
    for (let x = 0; x < width; x += 30) {
      const dark = ((x + y) / 30) % 2 === 0;
      floor.fillStyle(dark ? 0x0e0a08 : 0x1a1208, 1);
      floor.fillRect(x, y, 30, 30);
    }
  }

  // chandelier (overhead glow)
  const chandelier = scene.add.graphics().setDepth(-30);
  chandelier.fillStyle(0xb8843a, 0.8);
  chandelier.fillCircle(width / 2, 60, 30);
  const ch_glow = radialGlow(scene, 480, 'rgba(217,168,108,0.18)', 'rgba(217,168,108,0)');
  ch_glow.setPosition(width / 2, height * 0.4);
  ch_glow.setDepth(-39);

  // ornate framed PORTRAIT (covers safe — but we just make it interactive)
  const portrait = scene.add.container(width * 0.78, height * 0.4);
  const p = scene.add.graphics();
  p.fillStyle(0xb8843a, 1);
  p.fillRect(-70, -90, 140, 180);
  p.fillStyle(0x6e4a1c, 1);
  p.fillRect(-64, -84, 128, 168);
  // canvas
  const pgrad = gradientRect(scene, 120, 160, [{ offset: 0, color: '#4a3a2a' }, { offset: 1, color: '#1a1208' }]);
  pgrad.setDisplaySize(120, 160);
  pgrad.setPosition(0, 0);
  portrait.add([p, pgrad]);
  // figure silhouette
  const fg = scene.add.graphics();
  fg.fillStyle(0x000000, 0.9);
  fg.fillCircle(0, -40, 16);  // head
  fg.fillTriangle(-30, 60, 30, 60, 0, -20);  // shoulders+body
  portrait.add(fg);
  portrait.setDepth(-10);

  // CHESS TABLE
  const chess = scene.add.container(width * 0.28, height * 0.65);
  const t = scene.add.graphics();
  t.fillStyle(0x4a3220, 1);
  t.fillRect(-60, -10, 120, 80);
  t.fillStyle(0x2a1810, 1);
  t.fillRect(-60, 0, 120, 4);
  // chess board (8x8)
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const dark = (r + c) % 2 === 1;
      t.fillStyle(dark ? 0x3a2a1c : 0xe6d3a8, 1);
      t.fillRect(-48 + c * 12, -48 + r * 12, 12, 12);
    }
  }
  chess.add(t);
  chess.setDepth(-10);

  // GUESTBOOK on a pedestal
  const guestbook = scene.add.container(width * 0.5, height * 0.62);
  const gb = scene.add.graphics();
  gb.fillStyle(0x2a1810, 1);
  gb.fillRect(-30, 0, 60, 50);
  gb.fillStyle(0xb8843a, 1);
  gb.fillRect(-26, -10, 52, 14);
  // book
  gb.fillStyle(0x4a1a1a, 1);
  gb.fillRect(-22, -22, 44, 14);
  gb.lineStyle(1, 0xd9a86c, 1);
  gb.strokeRect(-22, -22, 44, 14);
  guestbook.add(gb);
  guestbook.setDepth(-10);

  // GUARD silhouette (patrol indicator)
  const guard = scene.add.container(0, height * 0.55);
  const gg = scene.add.graphics();
  gg.fillStyle(0x1a1410, 1);
  gg.fillRect(-10, -30, 20, 50);
  gg.fillCircle(0, -38, 9);
  gg.fillStyle(0xb8413a, 1);
  gg.fillCircle(0, -38, 4);  // tinted hatband
  guard.add(gg);
  guard.setDepth(-9);
  scene.tweens.add({
    targets: guard,
    x: { from: width * 0.1, to: width * 0.6 },
    duration: 7000,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });

  return { chess, portrait, guestbook, guard };
}

// ---------------- LIGHTHOUSE INTERIOR (Ch.5) ----------------

export function buildLighthouse(scene: Phaser.Scene): {
  logbook: Phaser.GameObjects.Container;
  music_box: Phaser.GameObjects.Container;
  star_chart: Phaser.GameObjects.Container;
  lens: Phaser.GameObjects.Container;
} {
  const { width, height } = scene.scale;

  // curved stone wall
  const stone = scene.add.graphics().setDepth(-50);
  for (let y = 0; y < height * 0.7; y += 14) {
    for (let x = ((y / 14) % 2) * 30; x < width; x += 60) {
      stone.fillStyle(0x2a261f, 1);
      stone.fillRect(x, y, 56, 12);
      stone.lineStyle(1, 0x000000, 0.5);
      stone.strokeRect(x, y, 56, 12);
    }
  }

  // spiral stair illusion
  const stair = scene.add.graphics().setDepth(-40);
  for (let i = 0; i < 12; i++) {
    stair.fillStyle(0x1a1410, 1);
    stair.fillTriangle(width * 0.5 - 100 + i * 18, height - i * 18, width * 0.5 + 100 - i * 18, height - i * 18, width * 0.5, height * 0.3);
  }

  // LENS (top of tower) — rotating beam dish
  const lens = scene.add.container(width * 0.5, height * 0.18);
  const lg = scene.add.graphics();
  lg.fillStyle(0x4a3a1c, 1);
  lg.fillCircle(0, 0, 40);
  lg.fillStyle(0xd9a86c, 0.85);
  lg.fillCircle(0, 0, 28);
  // facets
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    lg.lineStyle(1, 0xb8843a, 0.7);
    lg.lineBetween(0, 0, Math.cos(a) * 28, Math.sin(a) * 28);
  }
  lens.add(lg);
  lens.setDepth(-10);
  scene.tweens.add({ targets: lens, angle: 360, duration: 8000, repeat: -1 });

  // beam light pool
  const beam = radialGlow(scene, 720, 'rgba(217,168,108,0.16)', 'rgba(217,168,108,0)');
  beam.setPosition(width / 2, height * 0.5);
  beam.setDepth(-39);

  // LOGBOOK on desk
  const desk = drawDeskWithItems(scene, width * 0.22, height * 0.7, 200, 50);
  desk.setDepth(-15);

  const logbook = scene.add.container(width * 0.22, height * 0.65);
  const lb = scene.add.graphics();
  lb.fillStyle(0x2a1810, 1);
  lb.fillRect(-30, -22, 60, 44);
  lb.fillStyle(0xf1e7d3, 1);
  lb.fillRect(-26, -18, 52, 36);
  lb.fillStyle(0x1a2226, 0.7);
  for (let i = 0; i < 5; i++) lb.fillRect(-22, -14 + i * 6, 30 - i * 2, 1);
  logbook.add(lb);
  logbook.setDepth(-9);

  // MUSIC BOX
  const music_box = scene.add.container(width * 0.78, height * 0.66);
  const mb = scene.add.graphics();
  mb.fillStyle(0x6e2a2a, 1);
  mb.fillRect(-26, -16, 52, 32);
  mb.lineStyle(2, 0xd9a86c, 1);
  mb.strokeRect(-26, -16, 52, 32);
  // crank
  mb.fillStyle(0xb8843a, 1);
  mb.fillCircle(28, 0, 4);
  music_box.add(mb);
  music_box.setDepth(-9);

  // STAR CHART pinned on wall
  const star_chart = scene.add.container(width * 0.5, height * 0.5);
  const sc = scene.add.graphics();
  sc.fillStyle(0xf1e7d3, 0.85);
  sc.fillRect(-50, -30, 100, 60);
  // star dots
  for (let i = 0; i < 18; i++) {
    sc.fillStyle(0x1a1410, 0.9);
    sc.fillCircle(-44 + (i * 11) % 90, -24 + ((i * 7) % 50), 1.5);
  }
  // traced lines
  sc.lineStyle(0.5, 0xb8413a, 0.8);
  sc.lineBetween(-30, -10, -10, -20);
  sc.lineBetween(-10, -20, 20, -10);
  sc.lineBetween(20, -10, 30, 20);
  star_chart.add(sc);
  star_chart.setDepth(-9);

  return { logbook, music_box, star_chart, lens };
}

// ---------------- VAULT BENEATH (Ch.6) ----------------

export function buildVault(scene: Phaser.Scene): {
  carved_wall: Phaser.GameObjects.Container;
  iron_box: Phaser.GameObjects.Container;
  phone: Phaser.GameObjects.Container;
  candles: Phaser.GameObjects.Container;
} {
  const { width, height } = scene.scale;

  // dark stone
  const stone = scene.add.graphics().setDepth(-50);
  for (let y = 0; y < height; y += 22) {
    for (let x = ((y / 22) % 2) * 40; x < width; x += 80) {
      stone.fillStyle(0x141015, 1);
      stone.fillRect(x, y, 76, 20);
      stone.lineStyle(1, 0x000000, 0.6);
      stone.strokeRect(x, y, 76, 20);
    }
  }

  // CARVED NAMES WALL
  const carved_wall = scene.add.container(width * 0.25, height * 0.45);
  const cw = scene.add.graphics();
  cw.fillStyle(0x1a1410, 1);
  cw.fillRect(-90, -100, 180, 220);
  cw.fillStyle(0x4a3a3a, 0.6);
  for (let r = 0; r < 12; r++) {
    cw.fillRect(-80, -90 + r * 18, 60 + (r % 3) * 20, 2);
    cw.fillRect(-12, -90 + r * 18, 50 + (r % 4) * 14, 2);
  }
  carved_wall.add(cw);
  carved_wall.setDepth(-10);

  // CANDLES (5)
  const candles = scene.add.container(width * 0.5, height * 0.32);
  const colorMap = ['#d9a86c', '#b8413a', '#5e8a90', '#f1e7d3', '#1a1410'];
  for (let i = 0; i < 5; i++) {
    const cx = -100 + i * 50;
    const c = scene.add.graphics();
    c.fillStyle(0xf1e7d3, 1);
    c.fillRect(cx - 4, 0, 8, 26);
    // flame colored
    const fc = parseInt(colorMap[i]!.slice(1), 16);
    c.fillStyle(fc, 0.95);
    c.fillEllipse(cx, -6, 6, 10);
    candles.add(c);
    scene.tweens.add({ targets: c, scale: { from: 0.95, to: 1.05 }, duration: 400 + i * 90, yoyo: true, repeat: -1 });
  }
  candles.setDepth(-9);

  // IRON BOX
  const iron_box = scene.add.container(width * 0.78, height * 0.6);
  const ib = scene.add.graphics();
  ib.fillStyle(0x222a2e, 1);
  ib.fillRect(-30, -20, 60, 40);
  ib.lineStyle(2, 0x000000, 0.85);
  ib.strokeRect(-30, -20, 60, 40);
  ib.fillStyle(0xb8843a, 1);
  ib.fillCircle(0, 0, 5);
  iron_box.add(ib);
  iron_box.setDepth(-9);

  // PHONE on stone
  const phone = scene.add.container(width * 0.5, height * 0.74);
  const ph = scene.add.graphics();
  ph.fillStyle(0x1a1410, 1);
  ph.fillRoundedRect(-22, -16, 44, 32, 4);
  ph.fillStyle(0x000000, 1);
  ph.fillRoundedRect(-26, -22, 52, 6, 2);
  phone.add(ph);
  phone.setDepth(-9);
  // ring pulse
  const ringPulse = scene.add.circle(width * 0.5, height * 0.74, 18, 0xd9a86c, 0).setDepth(-8);
  scene.tweens.add({ targets: ringPulse, alpha: { from: 0, to: 0.4 }, scale: { from: 1, to: 2.5 }, duration: 1200, repeat: -1 });

  // ambient red glow
  const ambient = radialGlow(scene, 720, 'rgba(184,65,58,0.10)', 'rgba(184,65,58,0)');
  ambient.setPosition(width / 2, height / 2);
  ambient.setDepth(-39);

  return { carved_wall, iron_box, phone, candles };
}

// ---------------- CHAPEL (Ch.7 boss) ----------------

export function buildChapel(scene: Phaser.Scene): {
  altar: Phaser.GameObjects.Container;
  pike: Phaser.GameObjects.Container;
  clara: Phaser.GameObjects.Container;
  moon: Phaser.GameObjects.Container;
} {
  const { width, height } = scene.scale;

  // night sky with eclipse
  const sky = gradientRect(scene, width, height * 0.5, [
    { offset: 0, color: '#0c0a14' },
    { offset: 1, color: '#1a1410' },
  ]);
  sky.setDisplaySize(width, height * 0.5);
  sky.setPosition(width / 2, height * 0.25);
  sky.setDepth(-50);

  // floor
  const floor = scene.add.graphics().setDepth(-40);
  floor.fillStyle(0x1a1208, 1);
  floor.fillRect(0, height * 0.5, width, height * 0.5);

  // gothic windows
  const windows = scene.add.graphics().setDepth(-49);
  windows.fillStyle(0x222a2e, 1);
  for (let i = 0; i < 4; i++) {
    const wx = width * (0.18 + i * 0.21);
    windows.fillRect(wx - 30, height * 0.3, 60, 100);
    windows.fillStyle(0x4a3a1c, 0.5);
    windows.fillRect(wx - 28, height * 0.32, 56, 96);
    windows.fillStyle(0x222a2e, 1);
  }

  // ECLIPSE moon
  const moon = scene.add.container(width * 0.85, height * 0.18);
  const m = scene.add.graphics();
  m.fillStyle(0xf1e7d3, 1);
  m.fillCircle(0, 0, 40);
  m.fillStyle(0x0c0a14, 1);
  m.fillCircle(8, -2, 36);  // eclipse shadow
  // corona
  m.lineStyle(2, 0xd9a86c, 0.4);
  m.strokeCircle(0, 0, 48);
  moon.add(m);
  moon.setDepth(-30);
  scene.tweens.add({ targets: moon.list[0], rotation: { from: 0, to: 0.05 }, duration: 12000, yoyo: true, repeat: -1 });

  // ALTAR
  const altar = scene.add.container(width * 0.5, height * 0.7);
  const a = scene.add.graphics();
  a.fillStyle(0x2a261f, 1);
  a.fillRect(-80, -30, 160, 60);
  a.fillStyle(0x4a3a3a, 1);
  a.fillRect(-86, -36, 172, 6);
  // ritual circle
  a.lineStyle(2, 0xb8413a, 0.85);
  a.strokeCircle(0, -12, 24);
  altar.add(a);
  altar.setDepth(-10);

  // CLARA (bound at altar)
  const clara = scene.add.container(width * 0.5, height * 0.62);
  const cl = scene.add.graphics();
  cl.fillStyle(0x6e3a2a, 1);  // coat
  cl.fillRect(-12, -18, 24, 32);
  cl.fillStyle(0xe6b3a8, 1);  // skin
  cl.fillCircle(0, -24, 8);
  // ropes
  cl.lineStyle(2, 0x6e4a1c, 1);
  cl.strokeRect(-14, -10, 28, 16);
  clara.add(cl);
  clara.setDepth(-9);

  // PIKE (silhouette)
  const pike = scene.add.container(width * 0.66, height * 0.68);
  const pk = scene.add.graphics();
  pk.fillStyle(0x1a1410, 1);
  pk.fillRect(-12, -34, 24, 50);  // long coat
  pk.fillCircle(0, -38, 7);        // head
  // lamp
  pk.fillStyle(0xd9a86c, 0.95);
  pk.fillCircle(14, -10, 5);
  pk.lineStyle(1, 0xd9a86c, 1);
  pk.strokeCircle(14, -10, 8);
  pike.add(pk);
  pike.setDepth(-9);

  // candlelight pool
  const pool = radialGlow(scene, 520, 'rgba(184,65,58,0.18)', 'rgba(184,65,58,0)');
  pool.setPosition(width * 0.5, height * 0.7);
  pool.setDepth(-39);

  return { altar, pike, clara, moon };
}

// ---------------- shared fog texture ----------------

function createFogTexture(scene: Phaser.Scene): string | null {
  const key = 'fog_band';
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, 256, 64);
  if (!tex) return null;
  const ctx = tex.getContext();
  for (let i = 0; i < 30; i++) {
    const grad = ctx.createRadialGradient(Math.random() * 256, Math.random() * 64, 0, Math.random() * 256, Math.random() * 64, 30 + Math.random() * 30);
    grad.addColorStop(0, 'rgba(180,200,210,0.35)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 64);
  }
  tex.refresh();
  return key;
}

// re-export common helpers
export { drawDustMotes, drawWindow, drawRainOverWindow, drawWoodPanelWall, drawFloorBoards, drawOilLamp };
