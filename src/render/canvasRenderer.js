// =============================================================
// canvasRenderer.js — scena pixel-art 256x144, scalata a fattore intero
// =============================================================
import { PALETTE as P, ELEMENTS, biomeForWave } from '../data/gameData.js';
import { LAYOUT } from '../engine/gameLoop.js';
import { getSprite } from './sprites.js';
import { drawText } from './pixelFont.js';
import { t } from '../i18n/i18n.js';

const { W, H } = LAYOUT;
const fl = Math.floor;

// Icone elementali 5x5
const ELEMENT_ICONS = {
  fire:      ['..x..', '.xx..', '.xxx.', 'xxxxx', '.xxx.'],
  wind:      ['xxxx.', '....x', '.xxx.', 'x....', '.xxxx'],
  lightning: ['..xx.', '.xx..', 'xxxxx', '..xx.', '.xx..'],
  earth:     ['.....', '..x..', '.xxx.', 'xxxxx', 'xxxxx'],
  water:     ['..x..', '.xxx.', 'xxxxx', 'xxxxx', '.xxx.'],
};

// RNG deterministico per sfondi riproducibili
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeLayer(h, draw) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  return c;
}

/** Disegna una forma ripetendola a x±W per rendere lo strato piastrellabile. */
const wrapRect = (ctx, x, y, w, h) => {
  ctx.fillRect(x, y, w, h);
  if (x + w > W) ctx.fillRect(x - W, y, w, h);
  if (x < 0) ctx.fillRect(x + W, y, w, h);
};

function ditherRow(ctx, y, color, phase = 0) {
  ctx.fillStyle = color;
  for (let x = phase; x < W; x += 2) ctx.fillRect(x, y, 1, 1);
}

function pixelBlob(ctx, cx, cy, r, color, rng, edge) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = x * x + y * y;
      if (d <= r * r - (rng() < 0.3 ? r : 0)) wrapRect(ctx, cx + x, cy + y, 1, 1);
    }
  }
  if (edge) {
    ctx.fillStyle = edge;
    for (let x = -r; x <= r; x += 2) {
      const yy = -Math.round(Math.sqrt(Math.max(0, r * r - x * x)));
      wrapRect(ctx, cx + x, cy + yy + 1, 1, 1);
    }
  }
}

// ---------------------------------------------------------------
// Sfondi per bioma (strati a parallasse)
// ---------------------------------------------------------------
function skyLayer(top, mid, bandY) {
  return makeLayer(H, (ctx) => {
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, bandY);
    ctx.fillStyle = mid;
    ctx.fillRect(0, bandY, W, H - bandY);
    ditherRow(ctx, bandY - 2, mid, 0);
    ditherRow(ctx, bandY - 1, mid, 1);
    ditherRow(ctx, bandY - 1, mid, 0);
    ditherRow(ctx, bandY, top, 1);
  });
}

function buildForest() {
  const rng = mulberry32(11);
  const gy = LAYOUT.groundY;
  const far = makeLayer(H, (ctx) => {
    // linea di alberi lontani
    ctx.fillStyle = P.forest1;
    for (let x = 0; x < W; x++) {
      const h = 18 + Math.round(6 * Math.sin(x * 0.09) + 4 * Math.sin(x * 0.23 + 1));
      ctx.fillRect(x, gy - 20 - h, 1, h + 20);
    }
    for (let i = 0; i < 18; i++) {
      const x = fl(rng() * W);
      const h = 14 + fl(rng() * 10);
      for (let k = 0; k < h; k++) wrapRect(ctx, x - fl(k / 2), gy - 30 - h + k, k + 1, 1);
    }
  });
  const mid = makeLayer(H, (ctx) => {
    for (let i = 0; i < 4; i++) {
      const x = fl(i * 64 + rng() * 24);
      // tronco
      ctx.fillStyle = P.wood1;
      wrapRect(ctx, x, 20, 7, gy - 18);
      ctx.fillStyle = P.wood0;
      wrapRect(ctx, x + 5, 20, 2, gy - 18);
      ctx.fillStyle = P.wood2;
      wrapRect(ctx, x + 1, 30, 1, 40);
      // chioma
      pixelBlob(ctx, x + 3, 14, 16, P.moss, rng, P.leaf);
      pixelBlob(ctx, x - 10, 22, 9, P.moss, rng, P.leaf);
      pixelBlob(ctx, x + 16, 20, 10, P.forest1, rng, P.moss);
    }
  });
  const ground = makeLayer(H, (ctx) => {
    ctx.fillStyle = P.moss;
    ctx.fillRect(0, gy - 2, W, H - gy + 2);
    ctx.fillStyle = P.leaf;
    ctx.fillRect(0, gy - 2, W, 1);
    // sentiero di terra
    ctx.fillStyle = P.wood1;
    ctx.fillRect(0, gy + 6, W, 12);
    ctx.fillStyle = P.wood2;
    ctx.fillRect(0, gy + 6, W, 1);
    ctx.fillStyle = P.wood0;
    ctx.fillRect(0, gy + 17, W, 1);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = rng() < 0.5 ? P.wood2 : P.wood0;
      wrapRect(ctx, fl(rng() * W), gy + 8 + fl(rng() * 8), 2, 1);
    }
    // ciuffi d'erba
    for (let i = 0; i < 30; i++) {
      const x = fl(rng() * W);
      ctx.fillStyle = P.leaf;
      wrapRect(ctx, x, gy - 4, 1, 2);
      wrapRect(ctx, x + 2, gy - 3, 1, 1);
      ctx.fillStyle = P.forest1;
      wrapRect(ctx, x + 1, gy + 2 + fl(rng() * 2), 1, 1);
    }
  });
  return [
    { canvas: skyLayer(P.skyLight, P.skyMid, 52), speed: 0 },
    { canvas: far, speed: 0.15 },
    { canvas: mid, speed: 0.45 },
    { canvas: ground, speed: 1 },
  ];
}

function buildBridge() {
  const rng = mulberry32(23);
  const gy = LAYOUT.groundY;
  const far = makeLayer(H, (ctx) => {
    // montagne di ardesia con cime chiare
    for (let i = 0; i < 6; i++) {
      const cx = fl(i * 46 + rng() * 20);
      const h = 34 + fl(rng() * 22);
      for (let k = 0; k < h; k++) {
        ctx.fillStyle = k < 4 ? P.parch : k % 7 === 0 ? P.slate1 : P.slate2;
        wrapRect(ctx, cx - k, gy - 26 - h + k, k * 2 + 1, 1);
      }
    }
    ctx.fillStyle = P.slate1;
    ctx.fillRect(0, gy - 26, W, 30);
  });
  const mid = makeLayer(H, (ctx) => {
    // fiume
    ctx.fillStyle = P.slate1;
    ctx.fillRect(0, gy - 8, W, H - gy + 8);
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = rng() < 0.3 ? P.parch : P.slate2;
      wrapRect(ctx, fl(rng() * W), gy - 6 + fl(rng() * (H - gy + 4)), 3 + fl(rng() * 4), 1);
    }
  });
  const ground = makeLayer(H, (ctx) => {
    // assi del ponte
    ctx.fillStyle = P.wood2;
    ctx.fillRect(0, gy - 1, W, 7);
    for (let x = 0; x < W; x += 8) {
      ctx.fillStyle = P.ink;
      ctx.fillRect(x, gy - 1, 1, 7);
      ctx.fillStyle = P.wood1;
      ctx.fillRect(x + 1, gy + 4, 7, 2);
    }
    ctx.fillStyle = P.ink;
    ctx.fillRect(0, gy + 6, W, 1);
    ctx.fillStyle = P.wood0;
    ctx.fillRect(0, gy + 7, W, 2);
    // pali e corda
    for (let x = 0; x < W; x += 32) {
      ctx.fillStyle = P.wood0;
      ctx.fillRect(x + 2, gy - 15, 3, 14);
      ctx.fillStyle = P.wood1;
      ctx.fillRect(x + 2, gy - 15, 1, 14);
      ctx.fillStyle = P.parchDark;
      for (let k = 0; k < 32; k++) {
        const sag = Math.round(3 * Math.sin((k / 32) * Math.PI));
        ctx.fillRect(x + 4 + k, gy - 13 + sag, 1, 1);
      }
    }
  });
  return [
    { canvas: skyLayer(P.skyLight, P.parch, 40), speed: 0 },
    { canvas: far, speed: 0.12 },
    { canvas: mid, speed: 0.5 },
    { canvas: ground, speed: 1 },
  ];
}

function buildCanyon() {
  const rng = mulberry32(37);
  const gy = LAYOUT.groundY;
  const far = makeLayer(H, (ctx) => {
    // altopiani a strati
    for (let i = 0; i < 5; i++) {
      const x = fl(i * 56 + rng() * 16);
      const w = 30 + fl(rng() * 24);
      const top = gy - 50 - fl(rng() * 24);
      ctx.fillStyle = P.parchDark;
      wrapRect(ctx, x, top, w, gy - top);
      ctx.fillStyle = P.wood2;
      for (let y = top + 6; y < gy; y += 7) wrapRect(ctx, x, y, w, 2);
      ctx.fillStyle = P.parch;
      wrapRect(ctx, x, top, w, 1);
    }
  });
  const mid = makeLayer(H, (ctx) => {
    for (let i = 0; i < 4; i++) {
      const x = fl(i * 64 + rng() * 30);
      const top = gy - 36 - fl(rng() * 20);
      ctx.fillStyle = P.slate1;
      wrapRect(ctx, x, top, 12, gy - top);
      ctx.fillStyle = P.slate2;
      wrapRect(ctx, x, top, 3, gy - top);
      ctx.fillStyle = P.slate0;
      wrapRect(ctx, x + 10, top, 2, gy - top);
      ctx.fillStyle = P.ink;
      wrapRect(ctx, x + 5, top + 8, 1, 6);
      wrapRect(ctx, x + 6, top + 14, 1, 5);
    }
  });
  const ground = makeLayer(H, (ctx) => {
    ctx.fillStyle = P.slate2;
    ctx.fillRect(0, gy - 1, W, H - gy + 1);
    ctx.fillStyle = P.parchDark;
    ctx.fillRect(0, gy - 1, W, 1);
    ctx.fillStyle = P.slate1;
    ctx.fillRect(0, gy + 10, W, H - gy - 10);
    for (let i = 0; i < 24; i++) {
      const x = fl(rng() * W);
      const y = gy + 2 + fl(rng() * 18);
      ctx.fillStyle = P.slate0;
      wrapRect(ctx, x, y, 4, 1);
      wrapRect(ctx, x + 3, y + 1, 1, 1);
    }
  });
  return [
    { canvas: skyLayer(P.parch, P.skyLight, 46), speed: 0 },
    { canvas: far, speed: 0.12 },
    { canvas: mid, speed: 0.45 },
    { canvas: ground, speed: 1 },
  ];
}

const BG_BUILDERS = { forest: buildForest, bridge: buildBridge, canyon: buildCanyon };

// ---------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------
export class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    canvas.width = W;
    canvas.height = H;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;
    this.bg = new Map();
    this.fit();
    window.addEventListener('resize', () => this.fit());
  }

  /** Scala intera massima che entra nel contenitore. */
  fit() {
    const wrap = this.canvas.parentElement;
    const border = 8; // 4px di bordo per lato
    const availW = (wrap ? wrap.clientWidth : window.innerWidth) - border;
    const availH = Math.max(H, window.innerHeight * 0.7);
    const scale = Math.max(1, Math.min(fl(availW / W), fl(availH / H)));
    this.canvas.style.width = `${W * scale}px`;
    this.canvas.style.height = `${H * scale}px`;
  }

  layers(biomeId) {
    if (!this.bg.has(biomeId)) this.bg.set(biomeId, BG_BUILDERS[biomeId]());
    return this.bg.get(biomeId);
  }

  sprite(img, x, y) {
    this.ctx.drawImage(img, fl(x), fl(y));
  }

  render(c, state, stats) {
    const ctx = this.ctx;
    const biome = biomeForWave(state.wave);
    ctx.save();
    if (c.shake > 0) ctx.translate(fl(Math.random() * 3) - 1, fl(Math.random() * 3) - 1);

    // sfondo a parallasse
    for (const layer of this.layers(biome.id)) {
      const off = fl(c.scroll * layer.speed) % W;
      ctx.drawImage(layer.canvas, -off, 0);
      if (off > 0) ctx.drawImage(layer.canvas, W - off, 0);
    }

    // ombre a terra (pixel pieni, niente alpha)
    ctx.fillStyle = P.ink;
    const gy = LAYOUT.groundY;
    const drawShadow = (x, w) => {
      ctx.fillRect(fl(x + 2), gy, w - 4, 1);
    };

    // nemici (dal fondo verso il primo)
    for (let i = c.enemies.length - 1; i >= 0; i--) {
      const e = c.enemies[i];
      if (e.dead && e.deathT > 0.6) continue;
      let frame;
      let dx = 0;
      if (e.dead) frame = e.deathT < 0.3 ? 'down0' : 'down1';
      else if (e.anim === 'hurt') { frame = 'hurt'; dx = 1; }
      else if (e.anim === 'attack') { frame = 'attack'; dx = e.animT < 0.1 ? -5 : -2; }
      else frame = fl(e.animT * 2) % 2 ? 'idle1' : 'idle0';
      if (!e.dead) drawShadow(e.x, e.w);
      const img = getSprite(e.sprite, frame, { element: e.element, tint: e.tint });
      this.sprite(img, e.x + dx, gy - e.h);
      if (!e.dead) this.drawEnemyHud(e);
    }

    // compagno
    if (stats.companion > 0) {
      const cp = c.companion;
      let frame = fl(c.time * 2 + 1) % 2 ? 'idle1' : 'idle0';
      let dx = 0;
      if (c.phase === 'advance') frame = fl(c.time * 8 + 1) % 2 ? 'run1' : 'idle0';
      if (cp.anim === 'attack') { frame = 'attack'; dx = 4; }
      if (c.phase === 'retreat') frame = 'idle0';
      drawShadow(LAYOUT.companionX, 16);
      this.sprite(getSprite('companion', frame), LAYOUT.companionX + dx, gy - 16);
    }

    // giocatore
    this.drawPlayer(c);

    // effetti, particelle, testi
    this.drawEffects(c);
    for (const q of c.particles) {
      ctx.fillStyle = q.color;
      ctx.fillRect(fl(q.x), fl(q.y), 1, 1);
    }
    for (const t of c.texts) {
      drawText(ctx, t.text, t.x, t.y - fl((t.t / t.life) * 12), t.color, { align: 'center' });
    }

    this.drawHud(c, state, stats, biome);
    ctx.restore();
  }

  drawPlayer(c) {
    const p = c.player;
    const gy = LAYOUT.groundY;
    let frame = fl(c.time * 2) % 2 ? 'idle1' : 'idle0';
    let dx = 0;
    switch (p.anim) {
      case 'run': frame = fl(c.time * 8) % 2 ? 'run1' : 'idle0'; break;
      case 'attack': frame = 'attack'; dx = p.animT < 0.08 ? 4 : 2; break;
      case 'hurt': frame = 'hurt'; dx = -1; break;
      case 'defeat': frame = p.animT < 1.2 ? 'down0' : 'down1'; break;
      default: break;
    }
    if (p.anim !== 'defeat') {
      this.ctx.fillStyle = P.ink;
      this.ctx.fillRect(LAYOUT.playerX + 2, gy, 12, 1);
    }
    // scia del Passo Fantasma
    if (p.haste > 0 && p.anim !== 'defeat') {
      this.sprite(getSprite('player', 'ghost'), LAYOUT.playerX - 6 + dx, gy - 16);
    }
    this.sprite(getSprite('player', frame), LAYOUT.playerX + dx, gy - 16);

    // scudo di roccia: cornice a pixel
    if (p.shield > 0 && p.anim !== 'defeat') {
      const ctx = this.ctx;
      const x = LAYOUT.playerX - 2;
      const y = gy - 19;
      ctx.fillStyle = P.wood2;
      ctx.fillRect(x, y, 3, 1); ctx.fillRect(x, y, 1, 3);
      ctx.fillRect(x + 17, y, 3, 1); ctx.fillRect(x + 19, y, 1, 3);
      ctx.fillRect(x, y + 18, 3, 1); ctx.fillRect(x, y + 16, 1, 3);
      ctx.fillRect(x + 17, y + 18, 3, 1); ctx.fillRect(x + 19, y + 16, 1, 3);
    }
  }

  drawBar(x, y, w, h, ratio, fill, back, lag = null) {
    const ctx = this.ctx;
    x = fl(x); y = fl(y);
    ctx.fillStyle = P.ink;
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = back;
    ctx.fillRect(x, y, w, h);
    if (lag !== null) {
      ctx.fillStyle = P.parch;
      ctx.fillRect(x, y, fl(w * Math.max(0, Math.min(1, lag))), h);
    }
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, fl(w * Math.max(0, Math.min(1, ratio))), h);
  }

  drawElementIcon(element, x, y) {
    const ctx = this.ctx;
    const icon = ELEMENT_ICONS[element];
    const el = ELEMENTS[element];
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass === 0 ? P.ink : el.color;
      const o = pass === 0 ? 1 : 0;
      for (let r = 0; r < 5; r++) {
        for (let col = 0; col < 5; col++) {
          if (icon[r][col] === 'x') ctx.fillRect(fl(x) + col + o, fl(y) + r + o, 1, 1);
        }
      }
    }
  }

  drawEnemyHud(e) {
    const gy = LAYOUT.groundY;
    if (e.isBoss) {
      // barra del boss in alto
      const bw = 120;
      const bx = fl((W - bw) / 2);
      drawText(this.ctx, t(e.nameKey), W / 2, 14, P.parch, { align: 'center' });
      this.drawBar(bx, 24, bw, 4, e.hp / e.maxHp, P.verm, P.vermDark, e.hpLag / e.maxHp);
      this.drawElementIcon(e.element, bx - 9, 23);
    } else {
      const y = gy - e.h - 4;
      this.drawBar(e.x + 1, y, 14, 2, e.hp / e.maxHp, P.verm, P.vermDark, e.hpLag / e.maxHp);
      this.drawElementIcon(e.element, e.x + 5, y - 7);
    }
    if (e.slow > 0) {
      this.ctx.fillStyle = P.cobaltLight;
      this.ctx.fillRect(fl(e.x + 2), gy + 2, e.w - 4, 1);
    }
  }

  drawEffects(c) {
    const ctx = this.ctx;
    const gy = LAYOUT.groundY;
    for (const fx of c.effects) {
      const k = fx.t / fx.life;
      switch (fx.type) {
        case 'slash': {
          ctx.fillStyle = P.parch;
          const f = fl(k * 3);
          const x = fl(fx.x) - 4;
          const y = fl(fx.y) - 4;
          for (let i = 0; i < 6; i++) ctx.fillRect(x + i, y + 6 - i - f, 1, 1);
          break;
        }
        case 'fireball': {
          const x0 = LAYOUT.playerX + 16;
          const x = fl(x0 + (fx.x - x0) * Math.min(1, k * 1.6));
          const y = fl(fx.y) - 2;
          if (k < 0.62) {
            ctx.fillStyle = P.vermDark; ctx.fillRect(x - 4, y + 1, 3, 2);
            ctx.fillStyle = P.verm; ctx.fillRect(x - 2, y - 1, 5, 5);
            ctx.fillStyle = P.gold; ctx.fillRect(x - 1, y, 3, 3);
          } else {
            const r = 3 + fl((k - 0.62) * 20);
            ctx.fillStyle = P.verm;
            for (let a = 0; a < 8; a++) {
              ctx.fillRect(fl(fx.x + Math.cos(a * 0.785) * r), fl(fx.y + Math.sin(a * 0.785) * r), 2, 2);
            }
          }
          break;
        }
        case 'thunder': {
          if (fl(fx.t * 30) % 2) break; // sfarfallio netto
          let x = fl(fx.x);
          ctx.fillStyle = P.gold;
          for (let y = 0; y < fx.y; y += 4) {
            ctx.fillRect(x, y, 2, 4);
            x += (fl(y / 4) % 2 ? 2 : -2);
          }
          ctx.fillStyle = P.parch;
          ctx.fillRect(fl(fx.x) - 3, fl(fx.y) - 1, 7, 2);
          break;
        }
        case 'windblade': {
          ctx.fillStyle = P.leafLight;
          const x = fl(LAYOUT.playerX + 16 + k * 180);
          for (let i = 0; i < 3; i++) {
            ctx.fillRect(x - i * 10, gy - 6 - i * 6, 14, 1);
            ctx.fillRect(x - i * 10 + 4, gy - 5 - i * 6, 8, 1);
          }
          break;
        }
        case 'waterprison': {
          const x0 = LAYOUT.enemyX - 4;
          for (let x = 0; x < 110; x++) {
            const y = gy - 10 + fl(Math.sin(x * 0.3 + fx.t * 14) * 2);
            ctx.fillStyle = x % 6 === 0 ? P.parch : P.cobaltLight;
            ctx.fillRect(x0 + x, y - fl((1 - k) * 4), 1, 2);
          }
          break;
        }
        case 'rockwall': {
          ctx.fillStyle = P.wood2;
          const rise = fl(Math.min(1, k * 2) * 10);
          for (let i = 0; i < 3; i++) {
            ctx.fillRect(LAYOUT.playerX + 18 + i * 5, gy - rise, 4, rise);
            ctx.fillStyle = P.wood0;
            ctx.fillRect(LAYOUT.playerX + 21 + i * 5, gy - rise, 1, rise);
            ctx.fillStyle = P.wood2;
          }
          break;
        }
        case 'phantom': {
          ctx.fillStyle = P.parch;
          for (let i = 0; i < 6; i++) {
            const a = i + k * 6;
            ctx.fillRect(fl(LAYOUT.playerX + 8 + Math.cos(a) * 12), fl(gy - 8 + Math.sin(a) * 8), 1, 1);
          }
          break;
        }
        default: break;
      }
    }
  }

  drawHud(c, state, stats, biome) {
    const ctx = this.ctx;
    const p = c.player;
    // etichetta ondata
    drawText(ctx, t('hud.wave', { n: state.wave }), 4, 4, P.parch);
    drawText(ctx, t(`biome.${biome.id}`), 4, 12, P.parchDark);

    // barre del giocatore sopra lo sprite
    const bx = LAYOUT.playerX - 2;
    const by = LAYOUT.groundY - 27;
    this.drawBar(bx, by, 20, 2, p.hp / p.maxHp, P.verm, P.vermDark);
    this.drawBar(bx, by + 4, 20, 1, p.chakra / stats.maxChakra, P.cobaltLight, P.cobalt);
    if (p.shield > 0) {
      ctx.fillStyle = P.wood2;
      ctx.fillRect(bx, by - 2, fl(20 * Math.min(1, p.shield / p.maxHp)), 1);
    }

    // banner di inizio ondata
    if (c.banner) {
      const b = c.banner;
      const visible = b.t < b.life - 0.2 || fl(b.t * 20) % 2 === 0;
      if (visible) {
        const y = 48;
        ctx.fillStyle = P.ink;
        ctx.fillRect(0, y - 4, W, 22);
        ctx.fillStyle = P.wood1;
        ctx.fillRect(0, y - 3, W, 1);
        ctx.fillRect(0, y + 16, W, 1);
        const title = b.kind === 'boss' ? t('hud.boss') : t('hud.wave', { n: b.n });
        drawText(ctx, title, W / 2, y, b.color, { scale: 2, align: 'center', outline: false, shadow: P.wood0 });
        drawText(ctx, t(b.sub), W / 2, y + 11, P.parchDark, { align: 'center', outline: false, shadow: null });
      }
    }

    // nome della tecnica lanciata
    if (c.techText && !c.banner) {
      const rise = fl(c.techText.t * 6);
      drawText(ctx, t(`tech.${c.techText.techId}`), W / 2, 36 - rise, c.techText.color, { align: 'center' });
    }

    if (c.phase === 'retreat') {
      drawText(ctx, t('hud.retreat'), W / 2, 60, P.verm, { scale: 2, align: 'center' });
    }
  }
}
