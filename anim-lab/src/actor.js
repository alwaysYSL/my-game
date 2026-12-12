// Code-only animation for a character that exists as ONE still image.
//
// The figure's final pose is the sum of three independent layers, so they never fight over
// the same property:
//   loop  - idle breathing and the walk cycle, computed from the clock every frame
//   act   - one-shot moves (attack wind-up and lunge, recoil, bell swing), tweened
//   react - being hit (knockback, shake) and dying, tweened
// Styles change the feel of the loop: biped, heavy (slow, weighty), hound (gallop),
// float (hovering robes, no steps).
import * as Phaser from 'phaser';

const TAU = Math.PI * 2;
const STYLES = {
  //        idle period, breath, walk period, rock (deg), bounce (px at 60px tall), stretch
  biped: { idle: 2.4, breath: 0.012, step: 0.62, rock: 2.2, bounce: 2.4, stretch: 0.012 },
  heavy: { idle: 3.0, breath: 0.014, step: 0.95, rock: 3.2, bounce: 3.2, stretch: 0.02 },
  hound: { idle: 1.6, breath: 0.02, step: 0.4, rock: 3.4, bounce: 5, stretch: 0.035 },
  float: { idle: 2.8, breath: 0.008, step: 2.2, rock: 1.6, bounce: 0, stretch: 0 },
};

/** Textures the effects need; call once per scene before creating actors. */
export function makeFxTextures(scene) {
  if (scene.textures.exists('fx-dot')) return;
  const g = scene.make.graphics({ add: false });
  g.fillStyle(0xffffff, 1).fillCircle(6, 6, 6).generateTexture('fx-dot', 12, 12);
  g.clear();
  for (let i = 16; i > 0; i--) g.fillStyle(0xffffff, 0.09).fillCircle(32, 32, i * 2);
  g.generateTexture('fx-glow', 64, 64);
  g.clear();
  // crescent for melee swings, opening to the left (the attacker stands on the left)
  for (let i = 0; i < 7; i++) {
    g.lineStyle(7 - i, 0xffffff, 0.16 + i * 0.12);
    g.beginPath(); g.arc(14, 48, 40 - i * 1.6, -1.15, 1.15); g.strokePath();
  }
  g.generateTexture('fx-slash', 64, 96);
  g.clear();
  for (let i = 0; i < 10; i++) g.fillStyle(0xffffff, 0.1 + i * 0.09).fillRect(i * 5, 3 - Math.min(2, i * 0.3), 50 - i * 5, 2 + Math.min(4, i * 0.6));
  g.generateTexture('fx-bolt', 50, 8);
  g.destroy();
}

export class Actor {
  /**
   * @param scene  Phaser scene
   * @param key    texture key; the image is trimmed to the figure, feet on its bottom edge
   * @param o      { x, y, height, dir, style, hp }  height in px; dir +1 faces/attacks right, -1 left
   */
  constructor(scene, key, o) {
    this.scene = scene;
    this.dir = o.dir ?? 1;
    this.style = STYLES[o.style ?? 'biped'];
    this.floating = o.style === 'float';
    this.h = o.height;
    this.unit = this.h / 60; // motion amplitudes are tuned for a 60px figure
    this.maxHp = this.hp = o.hp ?? 3;
    this.dead = false;
    this.walk = 0; // 0 idle .. 1 walking, tweened so the two loops crossfade
    this.clock = Math.random() * 10;
    this.act = { dx: 0, dy: 0, ang: 0, sx: 1, sy: 1 };
    this.react = { dx: 0, ang: 0, sy: 1, alpha: 1, dark: 0 };

    this.root = scene.add.container(o.x, o.y);
    this.shadow = scene.add.ellipse(0, 1, this.h * 0.62, this.h * 0.15, 0x000000, 0.45);
    this.body = scene.add.image(0, 0, key).setOrigin(0.5, 1);
    this.k = this.h / this.body.height;
    this.body.setScale(this.k);
    this.bar = scene.add.graphics();
    this.root.add([this.shadow, this.body, this.bar]);
    this.drawBar();
    this.update(0);
  }

  get x() { return this.root.x; }
  get y() { return this.root.y; }
  /** Chest height in scene coordinates: where bolts leave and hits land. */
  get chest() { return { x: this.root.x, y: this.root.y - this.h * 0.55 }; }

  setPosition(x, y) { this.root.setPosition(x, y).setDepth(y); return this; }
  /** Rescale for perspective: figures further up the board are smaller. */
  setHeight(h) { this.h = h; this.unit = h / 60; this.k = h / this.body.height; this.shadow.setSize(h * 0.62, h * 0.15); this.drawBar(); }

  setWalking(on) {
    if (this.dead || this._walking === on) return;
    this._walking = on;
    this.scene.tweens.add({ targets: this, walk: on ? 1 : 0, duration: 220, ease: 'Sine.easeInOut' });
  }

  /** Called every frame with the frame time in ms. */
  update(dtMs) {
    this.clock += dtMs / 1000;
    const s = this.style, t = this.clock, u = this.unit;
    // idle: breathing from the feet up; floaters also hover
    const br = Math.sin((t / s.idle) * TAU);
    let sy = 1 + s.breath * br, sx = 1 - s.breath * 0.5 * br, ang = 0.4 * Math.sin((t / (s.idle * 1.7)) * TAU), dy = 0;
    if (this.floating) dy = (-4 + 2.4 * Math.sin((t / s.idle) * TAU)) * u;
    // walk: rock side to side, bounce twice per cycle; floaters lean and drift instead
    if (this.walk > 0.001) {
      const ph = (t / s.step) * TAU, w = this.walk;
      const bounce = (1 - Math.cos(ph * 2)) / 2;
      const wAng = this.floating ? 3 * this.dir + s.rock * Math.sin(ph) : s.rock * Math.sin(ph) + 1.2 * this.dir;
      const wDy = this.floating ? (-5 + 3 * Math.sin(ph)) * u : -s.bounce * bounce * u;
      const wSy = 1 + s.stretch * Math.cos(ph * 2);
      ang = ang * (1 - w) + wAng * w;
      dy = dy * (1 - w) + wDy * w;
      sy = sy * (1 - w) + wSy * w;
      sx = sx * (1 - w) + (2 - wSy) * w;
    }
    const a = this.act, r = this.react;
    this.body.x = a.dx + r.dx;
    this.body.y = dy + a.dy;
    this.body.angle = ang + a.ang + r.ang;
    this.body.setScale(this.k * sx * a.sx, this.k * sy * a.sy * r.sy);
    this.body.alpha = r.alpha;
    // the shadow shrinks as the figure leaves the ground
    const lift = Math.min(1, -(dy + a.dy) / (8 * u));
    this.shadow.setScale(1 - 0.25 * Math.max(0, lift)).setAlpha(0.45 * r.alpha);
    if (r.dark > 0 && !this._flash) {
      const c = Math.round(255 - r.dark * 215);
      this.body.setTint(Phaser.Display.Color.GetColor(c, Math.round(c * 0.86), Math.round(c * 0.86)));
    }
  }

  // ---------- one-shot moves ----------
  _chain(steps) {
    this._act?.stop();
    this._act = this.scene.tweens.chain({ targets: this.act, tweens: steps });
  }

  /** Melee: lean back, lunge, swing mark, recover. onImpact fires when the blow lands. */
  melee(onImpact, tint = 0xffe2b0) {
    if (this.dead) return;
    const d = this.dir, u = this.unit;
    this._chain([
      { dx: -5 * u * d, ang: -7 * d, sy: 0.97, duration: 170, ease: 'Quad.easeOut' },
      { dx: 18 * u * d, ang: 10 * d, sy: 1.03, sx: 1.04, duration: 85, ease: 'Quad.easeIn', onComplete: () => { if (!this.dead) { this.slash(tint); onImpact?.(); } } },
      { dx: 14 * u * d, ang: 6 * d, duration: 70 },
      { dx: 0, ang: 0, sx: 1, sy: 1, duration: 300, ease: 'Sine.easeOut' },
    ]);
  }

  slash(tint) {
    const d = this.dir, c = this.chest;
    const s = this.scene.add.image(c.x + this.h * 0.42 * d, c.y, 'fx-slash').setTint(tint).setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(this.y + 1).setScale(this.h / 150 * d, this.h / 130).setAngle(-25 * d);
    this.scene.tweens.add({ targets: s, angle: 25 * d, alpha: 0, scaleX: s.scaleX * 1.35, scaleY: s.scaleY * 1.2, duration: 190, ease: 'Quad.easeOut', onComplete: () => s.destroy() });
  }

  /** Ranged: brace, recoil, and a bolt that flies to (tx, ty). onImpact fires on arrival. */
  shoot(tx, ty, onImpact, tint = 0xffb060) {
    if (this.dead) return;
    const d = this.dir, u = this.unit;
    this._chain([
      { dx: 2 * u * d, sy: 0.985, duration: 140, ease: 'Quad.easeOut' },
      { dx: -5 * u * d, ang: -4 * d, duration: 60, ease: 'Quad.easeOut', onComplete: () => {
        const c = this.chest, x0 = c.x + this.h * 0.3 * d, y0 = c.y - this.h * 0.04;
        const b = this.scene.add.image(x0, y0, 'fx-bolt').setTint(tint).setBlendMode(Phaser.BlendModes.ADD).setDepth(this.y + 1).setFlipX(d < 0).setScale(this.h / 70);
        const flash = this.scene.add.image(x0, y0, 'fx-glow').setTint(tint).setBlendMode(Phaser.BlendModes.ADD).setDepth(this.y + 1).setScale(0.5);
        this.scene.tweens.add({ targets: flash, alpha: 0, scale: 1.1, duration: 160, onComplete: () => flash.destroy() });
        this.scene.tweens.add({ targets: b, x: tx, y: ty, duration: Math.max(90, Math.abs(tx - x0) * 1.5), onComplete: () => { b.destroy(); onImpact?.(); } });
      } },
      { dx: 0, ang: 0, sy: 1, duration: 320, ease: 'Sine.easeOut' },
    ]);
  }

  /** Bell swing: two heavy arcs and a ring of sound that rolls down the lane. */
  toll(reach, onImpact) {
    if (this.dead) return;
    const d = this.dir, u = this.unit;
    this._chain([
      { ang: -8 * d, dx: -3 * u * d, duration: 240, ease: 'Sine.easeOut' },
      { ang: 9 * d, dx: 5 * u * d, duration: 150, ease: 'Quad.easeIn', onComplete: () => {
        for (let i = 0; i < 2; i++) {
          const ring = this.scene.add.ellipse(this.x + this.h * 0.2 * d, this.y - this.h * 0.12, this.h * 0.5, this.h * 0.2).setStrokeStyle(2.5, 0xffd890, 0.9).setFillStyle(0, 0).setDepth(this.y - 1).setBlendMode(Phaser.BlendModes.ADD);
          this.scene.tweens.add({ targets: ring, x: ring.x + reach * 0.5 * d, scaleX: reach / (this.h * 0.25), scaleY: 2.2, alpha: 0, delay: i * 110, duration: 620, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });
        }
        this.scene.time.delayedCall(200, () => onImpact?.());
      } },
      { ang: -4 * d, dx: 0, duration: 260, ease: 'Sine.easeInOut' },
      { ang: 0, duration: 260, ease: 'Sine.easeOut' },
    ]);
  }

  /** Support pulse (lantern): a warm bloom and embers rising from (ox, oy) relative to the feet. */
  kindle(ox, oy) {
    if (this.dead) return;
    const x = this.x + ox, y = this.y + oy;
    this._chain([{ sy: 1.035, sx: 0.985, dy: -1.5 * this.unit, duration: 260, ease: 'Sine.easeOut' }, { sy: 1, sx: 1, dy: 0, duration: 420, ease: 'Sine.easeInOut' }]);
    const glow = this.scene.add.image(x, y, 'fx-glow').setTint(0xff9a3a).setBlendMode(Phaser.BlendModes.ADD).setDepth(this.y + 1).setScale(0.4).setAlpha(0.9);
    this.scene.tweens.add({ targets: glow, scale: 2.2, alpha: 0, duration: 700, ease: 'Quad.easeOut', onComplete: () => glow.destroy() });
    burst(this.scene, x, y, { count: 7, tints: [0xffb050, 0xff7a2a, 0xffe0a0], rise: 46, spread: 16, life: 900, depth: this.y + 2, add: true });
  }

  // ---------- reactions ----------
  /** Take damage: white flash, knockback, shake. Returns true when this kills the actor. */
  hit(dmg = 1, push = 5) {
    if (this.dead) return false;
    this.hp -= dmg;
    this.drawBar();
    this._flash = true;
    this.body.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(70, () => { this._flash = false; this.body.clearTint().setTintMode(Phaser.TintModes.MULTIPLY); });
    if (this.hp <= 0) { this.die(); return true; }
    const d = -this.dir, u = this.unit, r = this.react;
    this._react?.stop();
    this._react = this.scene.tweens.chain({ targets: r, tweens: [
      { dx: push * u * d, ang: 5 * d, sy: 0.97, duration: 60, ease: 'Quad.easeOut' },
      { dx: push * 0.4 * u * d, ang: -2 * d, duration: 70 },
      { dx: 0, ang: 0, sy: 1, duration: 200, ease: 'Sine.easeOut' },
    ] });
    return false;
  }

  /** Death: stagger back, darken and crumble to ash. */
  die(onDone) {
    if (this.dead) return;
    this.dead = true;
    this._act?.stop(); this._react?.stop();
    this.bar.clear();
    const d = -this.dir, u = this.unit, r = this.react;
    this.scene.tweens.add({ targets: r, dx: 9 * u * d, ang: 13 * d, dark: 1, duration: 420, ease: 'Quad.easeOut' });
    this.scene.tweens.add({ targets: r, sy: 0.72, alpha: 0, delay: 300, duration: 620, ease: 'Quad.easeIn', onComplete: () => { this.root.destroy(); (onDone ?? this.onDeath)?.(); } });
    for (let i = 0; i < 4; i++) {
      this.scene.time.delayedCall(280 + i * 120, () => burst(this.scene, this.x + r.dx, this.y - this.h * (0.2 + 0.15 * i), {
        count: 9, tints: [0x9a8f96, 0x5c5358, 0x2e282b, 0xff8a3a], rise: 60, spread: this.h * 0.3, life: 1000, depth: this.y + 2,
      }));
    }
  }

  drawBar() {
    const g = this.bar, w = Math.max(18, this.h * 0.42), y = -this.h - 7;
    g.clear();
    if (this.dead || this.hideBar) return;
    g.fillStyle(0x050307, 1).fillRect(-w / 2 - 1, y - 1, w + 2, 5);
    g.fillStyle(0x1c1517, 1).fillRect(-w / 2, y, w, 3);
    g.fillStyle(this.dir > 0 ? 0xb8b83a : 0xd0342a, 1).fillRect(-w / 2, y, w * Math.max(0, this.hp / this.maxHp), 3);
  }
}

/** A puff of particles that rise and fade: embers, ash. */
export function burst(scene, x, y, { count, tints, rise, spread, life, depth, add = false }) {
  for (let i = 0; i < count; i++) {
    const p = scene.add.image(x + (Math.random() - 0.5) * spread * 2, y + (Math.random() - 0.5) * spread, 'fx-dot')
      .setTint(tints[Math.floor(Math.random() * tints.length)]).setScale(0.12 + Math.random() * 0.22).setDepth(depth);
    if (add) p.setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: p, x: p.x + (Math.random() - 0.5) * spread * 1.6, y: p.y - rise * (0.5 + Math.random()), alpha: 0, scale: 0.03,
      duration: life * (0.6 + Math.random() * 0.6), ease: 'Sine.easeOut', onComplete: () => p.destroy(),
    });
  }
}
