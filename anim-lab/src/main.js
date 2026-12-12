// Animation lab: every character is one still image, all motion is code (see actor.js).
// A scripted skirmish loops on the board so each move can be judged in context:
//   idle (everyone), walk (enemies, four styles), melee, ranged, bell toll, lantern pulse,
//   hit and death. This is not the game: no cards, no economy, no win or lose.
import * as Phaser from 'phaser';
import { Actor, makeFxTextures } from './actor.js';
import { feet, rowHeight, colWidth, DW, DH, COLS } from './board.js';

const ZOOM = 1.5;
const SPRITES = ['unit_commander', 'unit_cinder_acolyte', 'unit_penitent_thrall', 'unit_plague_arbalester', 'unit_iron_inquisitor',
  'unit_hollow_bellringer', 'enemy_ash_hound', 'enemy_crypt_brute', 'enemy_blood_herald'];

// rows: figure height in tile rows.  attack: melee | shoot | toll | kindle.  range and speed in columns.
const UNITS = [
  { key: 'unit_commander', u: -1, row: 2, rows: 2.0, attack: null },
  { key: 'unit_cinder_acolyte', u: 0, row: 0, rows: 1.85, attack: 'kindle', cooldown: 3.6 },
  { key: 'unit_plague_arbalester', u: 2, row: 1, rows: 1.7, attack: 'shoot', range: 6.2, cooldown: 1.5 },
  { key: 'unit_iron_inquisitor', u: 2, row: 2, rows: 1.9, attack: 'melee', range: 1.35, cooldown: 1.3 },
  { key: 'unit_penitent_thrall', u: 0, row: 3, rows: 1.5, attack: 'melee', range: 1.3, cooldown: 0.9 },
  { key: 'unit_hollow_bellringer', u: 1, row: 4, rows: 2.1, attack: 'toll', range: 3.6, cooldown: 2.8 },
];
const WAVES = [
  { key: 'enemy_ash_hound', row: 1, rows: 0.85, style: 'hound', hp: 3, speed: 0.95, from: 8.2, again: 1.2 },
  { key: 'enemy_crypt_brute', row: 2, rows: 2.5, style: 'heavy', hp: 6, speed: 0.42, from: 5.2, again: 2.0 },
  { key: 'enemy_ash_hound', row: 3, rows: 0.9, style: 'hound', hp: 2, speed: 1.05, from: 6.5, again: 2.4 },
  { key: 'enemy_blood_herald', row: 4, rows: 2.7, style: 'float', hp: 4, speed: 0.5, from: 6.4, again: 1.6 },
];

class Lab extends Phaser.Scene {
  preload() {
    this.load.image('bg', 'assets/bg_backdrop.webp');
    for (const k of SPRITES) this.load.image(k, `assets/${k}.webp`);
  }

  create() {
    makeFxTextures(this);
    this.cameras.main.setZoom(ZOOM).centerOn(DW / 2, DH / 2);
    this.add.image(0, 0, 'bg').setOrigin(0).setDisplaySize(DW, DH).setDepth(-10);

    this.units = UNITS.map((d) => {
      const [x, y] = feet(d.u, d.row);
      const a = new Actor(this, d.key, { x, y, height: d.rows * rowHeight(d.u, d.row), dir: 1, hp: 99 });
      a.hideBar = true; a.drawBar();
      a.setPosition(x, y);
      return { ...d, actor: a, wait: 0.6 + Math.random() };
    });
    this.enemies = [];
    WAVES.forEach((w, i) => this.time.delayedCall(i * 350, () => this.spawn(w)));
  }

  spawn(w) {
    const e = { ...w, u: w.from, wait: 0.5, push: 0 };
    const [x, y] = feet(e.u, e.row);
    e.actor = new Actor(this, w.key, { x, y, height: w.rows * rowHeight(e.u, e.row), dir: -1, style: w.style, hp: w.hp });
    e.actor.setPosition(x, y);
    e.actor.root.setAlpha(0);
    this.tweens.add({ targets: e.actor.root, alpha: 1, duration: 500 });
    e.actor.onDeath = () => {
      this.enemies.splice(this.enemies.indexOf(e), 1);
      this.time.delayedCall(w.again * 1000, () => this.spawn({ ...w, from: COLS - 0.6 }));
    };
    this.enemies.push(e);
  }

  update(_, dtMs) {
    const dt = Math.min(0.05, dtMs / 1000);

    for (const e of this.enemies) {
      const a = e.actor;
      if (a.dead) continue;
      const blocker = this.units.find((n) => n.row === e.row && n.u >= 0 && e.u <= n.u + 0.95);
      const pushed = e.push > 0.001;
      if (pushed) { const step = Math.min(e.push, dt * 5); e.u += step; e.push -= step; }
      else if (!blocker) e.u -= e.speed * dt;
      a.setWalking(!blocker && !pushed);
      const [x, y] = feet(e.u, e.row);
      a.setPosition(x, y);
      a.setHeight(e.rows * rowHeight(e.u, e.row));
      e.wait -= dt;
      if (blocker && !pushed && e.wait <= 0) {
        e.wait = e.style === 'heavy' ? 2.1 : 1.3;
        a.melee(() => blocker.actor.hit(0, e.style === 'heavy' ? 7 : 4), 0xff5a3a);
      }
    }

    for (const n of this.units) {
      const a = n.actor;
      n.wait -= dt;
      if (n.wait > 0 || !n.attack) continue;
      if (n.attack === 'kindle') { n.wait = n.cooldown; a.kindle(a.h * 0.34, -a.h * 0.46); continue; }
      const target = this.enemies.filter((e) => e.row === n.row && !e.actor.dead && e.u - n.u <= n.range).sort((p, q) => p.u - q.u)[0];
      if (!target) continue;
      n.wait = n.cooldown;
      const t = target.actor;
      if (n.attack === 'melee') a.melee(() => t.hit(1));
      else if (n.attack === 'shoot') a.shoot(t.chest.x - target.speed * colWidth(target.u, n.row) * 0.12, t.chest.y, () => t.hit(1, 3));
      else if (n.attack === 'toll') {
        a.toll(n.range * colWidth(n.u + 2, n.row), () => {
          for (const e of this.enemies) if (e.row === n.row && !e.actor.dead && e.u - n.u <= n.range + 0.5) { e.actor.hit(1, 8); e.push = 1.3; }
        });
      }
    }

    for (const n of this.units) n.actor.update(dtMs);
    for (const e of this.enemies) e.actor.update(dtMs);
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: DW * ZOOM,
  height: DH * ZOOM,
  backgroundColor: '#070506',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: Lab,
});
// tools/art/capture.mjs drives the clock through this to record a preview
window.__lab = game;
