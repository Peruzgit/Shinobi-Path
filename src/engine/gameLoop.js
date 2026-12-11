// =============================================================
// gameLoop.js — loop rAF a deltaTime, ondate, combattimento, offline
// =============================================================
import {
  BALANCE, ENEMIES, ELEMENTS, TECHNIQUES_BY_ID, TECHNIQUES,
  biomeForWave, computeStats, elementMultiplier, estimateOffline, formatNumber, isBossWave, PALETTE,
} from '../data/gameData.js';
import { emit, game, log, on } from '../state/gameState.js';
import { t } from '../i18n/i18n.js';

/** Coordinate logiche della scena (pixel reali, 256x144). */
export const LAYOUT = {
  W: 256,
  H: 144,
  groundY: 118,
  playerX: 56,
  companionX: 34,
  enemyX: 100,
  enemySpacing: 21,
};

const STEP = 1 / 60; // passo fisso della simulazione
const MAX_FRAME = 0.25; // clamp del delta per frame

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export class GameLoop {
  constructor(renderer) {
    this.renderer = renderer;
    this.last = 0;
    this.acc = 0;
    this.statsDirty = true;
    this._stats = null;
    this.frame = this.frame.bind(this);
    on('change', () => { this.statsDirty = true; });
    on('reset', () => { this.statsDirty = true; this.resetCombat(); });
    this.resetCombat();
  }

  get stats() {
    if (this.statsDirty || !this._stats) {
      this._stats = computeStats(game.state);
      this.statsDirty = false;
    }
    return this._stats;
  }

  // -------------------------------------------------------------
  // Ciclo principale
  // -------------------------------------------------------------
  start() {
    this.last = performance.now();
    requestAnimationFrame(this.frame);
  }

  /** Da chiamare al ritorno su una scheda nascosta, per non "recuperare" frame. */
  resync() {
    this.last = performance.now();
    this.acc = 0;
  }

  frame(now) {
    const dt = Math.min(MAX_FRAME, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.acc += dt;
    while (this.acc >= STEP) {
      this.step(STEP);
      this.acc -= STEP;
    }
    this.renderer.render(this.combat, game.state, this.stats);
    requestAnimationFrame(this.frame);
  }

  // -------------------------------------------------------------
  // Stato del combattimento (runtime, non salvato)
  // -------------------------------------------------------------
  resetCombat() {
    const s = this.stats;
    this.combat = {
      time: 0,
      phase: 'advance', // advance | fight | retreat
      phaseT: 0.8,
      scroll: 0,
      shake: 0,
      banner: null,
      techText: null,
      player: {
        hp: s.maxHp, maxHp: s.maxHp, chakra: 0, shield: 0,
        atkTimer: 0.4, attackCount: 0, haste: 0, anim: 'run', animT: 0,
      },
      companion: { timer: 0.6, anim: 'idle', animT: 0 },
      enemies: [],
      effects: [],
      texts: [],
      particles: [],
    };
  }

  makeEnemy(typeId, element, wave, boss, index) {
    const def = ENEMIES[typeId];
    const biome = biomeForWave(wave);
    const hpMul = boss ? BALANCE.bossHpMul : def.hp;
    const hp = Math.max(1, Math.floor(BALANCE.enemyHp(wave) * hpMul));
    const tx = LAYOUT.enemyX + index * LAYOUT.enemySpacing;
    return {
      nameKey: boss ? `boss.${biome.id}` : `enemy.${def.id}`,
      sprite: boss ? 'boss' : def.sprite,
      tint: boss ? biome.boss.tint : null,
      isBoss: boss,
      coinMul: boss ? BALANCE.bossCoinMul : def.coin,
      element,
      hp, maxHp: hp, hpLag: hp,
      atk: BALANCE.enemyAtk(wave) * (boss ? BALANCE.bossAtkMul : def.atk),
      interval: boss ? 2.0 : def.interval,
      timer: (boss ? 2.0 : def.interval) * (0.7 + Math.random() * 0.5),
      slow: 0,
      anim: 'idle', animT: Math.random() * 2,
      x: tx + 70 + index * 8, tx,
      w: boss ? 24 : 16, h: boss ? 24 : 16,
      dead: false, deathT: 0,
    };
  }

  spawnWave() {
    const st = game.state;
    const w = st.wave;
    const biome = biomeForWave(w);
    const c = this.combat;
    c.enemies = [];
    if (isBossWave(w)) {
      c.enemies.push(this.makeEnemy('bandit', biome.boss.element, w, true, 0));
      c.banner = { kind: 'boss', n: w, sub: `boss.${biome.id}`, t: 0, life: 1.8, color: PALETTE.verm };
      log('log.bossAppears', { n: w, name: { key: `boss.${biome.id}` } }, 'boss');
    } else {
      const n = BALANCE.waveSize();
      for (let i = 0; i < n; i++) c.enemies.push(this.makeEnemy(pick(biome.enemies), pick(biome.elements), w, false, i));
      c.banner = { kind: 'wave', n: w, sub: `biome.${biome.id}`, t: 0, life: 1.4, color: PALETTE.parch };
    }
    c.phase = 'fight';
    c.player.anim = 'idle';
  }

  front() {
    return this.combat.enemies.find((e) => !e.dead) || null;
  }

  activeTechniques() {
    const st = game.state;
    return st.techniques.equipped
      .slice(0, this.stats.techSlots)
      .map((id) => id && TECHNIQUES_BY_ID[id])
      .filter((t) => t && st.bestWave >= t.unlockWave);
  }

  // -------------------------------------------------------------
  // Passo di simulazione
  // -------------------------------------------------------------
  step(dt) {
    const c = this.combat;
    const p = c.player;
    c.time += dt;
    game.state.stats.playTime += dt;

    // timer cosmetici
    p.animT += dt;
    c.companion.animT += dt;
    if ((p.anim === 'attack' && p.animT > 0.18) || (p.anim === 'hurt' && p.animT > 0.15)) p.anim = 'idle';
    if (c.companion.anim === 'attack' && c.companion.animT > 0.18) c.companion.anim = 'idle';
    c.shake = Math.max(0, c.shake - dt);
    if (c.banner && (c.banner.t += dt) > c.banner.life) c.banner = null;
    if (c.techText && (c.techText.t += dt) > c.techText.life) c.techText = null;
    c.texts = c.texts.filter((t) => (t.t += dt) < t.life);
    c.effects = c.effects.filter((e) => (e.t += dt) < e.life);
    c.particles = c.particles.filter((q) => {
      q.t += dt; q.vy += 220 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      return q.t < q.life;
    });

    for (const e of c.enemies) {
      e.animT += dt;
      if ((e.anim === 'attack' && e.animT > 0.22) || (e.anim === 'hurt' && e.animT > 0.12)) e.anim = 'idle';
      if (e.x > e.tx) e.x = Math.max(e.tx, e.x - 90 * dt);
      if (e.hpLag > e.hp) e.hpLag = Math.max(e.hp, e.hpLag - e.maxHp * 1.2 * dt);
      if (e.dead) e.deathT += dt;
    }

    switch (c.phase) {
      case 'advance':
        c.scroll += 48 * dt;
        p.anim = 'run';
        if ((c.phaseT -= dt) <= 0) this.spawnWave();
        break;
      case 'retreat':
        if ((c.phaseT -= dt) <= 0) {
          c.enemies = [];
          p.hp = p.maxHp;
          p.chakra = 0;
          p.shield = 0;
          c.phase = 'advance';
          c.phaseT = 0.8;
        }
        break;
      default:
        this.fight(dt);
    }
  }

  fight(dt) {
    const c = this.combat;
    const p = c.player;
    const s = this.stats;

    if (p.maxHp !== s.maxHp) {
      p.hp = Math.min(s.maxHp, p.hp + Math.max(0, s.maxHp - p.maxHp));
      p.maxHp = s.maxHp;
    }
    p.chakra = Math.min(s.maxChakra, p.chakra + BALANCE.chakraPerSec * s.chakraRegen * dt);

    // ricompatta la fila di nemici vivi
    let idx = 0;
    for (const e of c.enemies) {
      if (e.dead) continue;
      e.tx = LAYOUT.enemyX + idx * LAYOUT.enemySpacing;
      idx++;
    }

    const target = this.front();
    if (target && target.x - target.tx < 6) {
      p.atkTimer -= dt;
      if (p.atkTimer <= 0) {
        p.atkTimer += 1 / s.aps;
        this.playerAttack(s);
      }
      if (s.companion > 0) {
        c.companion.timer -= dt;
        if (c.companion.timer <= 0) {
          c.companion.timer += 1 / (s.aps * 0.8);
          this.companionAttack(s);
        }
      }
      this.checkChakraTechniques(s);
    }

    for (const e of c.enemies) if (!e.dead) e.slow = Math.max(0, e.slow - dt);
    const fr = this.front();
    if (fr && fr.x - fr.tx < 2) {
      fr.timer -= dt * (fr.slow > 0 ? 0.5 : 1);
      if (fr.timer <= 0) {
        fr.timer += fr.interval;
        this.enemyAttack(fr, s);
      }
    }

    if (p.hp <= 0) {
      this.playerDefeated();
      return;
    }
    if (c.enemies.length && c.enemies.every((e) => e.dead && e.deathT > 0.6)) this.waveCleared();
  }

  // -------------------------------------------------------------
  // Azioni di combattimento
  // -------------------------------------------------------------
  playerAttack(s) {
    const c = this.combat;
    const p = c.player;
    const t = this.front();
    if (!t) return;
    let dmg = s.atk;
    const crit = s.critChance > 0 && Math.random() < s.critChance;
    if (crit) dmg *= s.critMult;
    if (p.haste > 0) { dmg *= 2; p.haste--; }
    this.damageEnemy(t, dmg, game.state.element, { crit });
    c.effects.push({ type: 'slash', x: t.x + t.w / 2, y: LAYOUT.groundY - t.h / 2, t: 0, life: 0.15 });
    p.anim = 'attack';
    p.animT = 0;
    p.chakra = Math.min(s.maxChakra, p.chakra + BALANCE.chakraPerHit * s.chakraRegen);
    p.attackCount++;
    for (const tech of this.activeTechniques()) {
      if (tech.trigger.type === 'every' && p.attackCount % tech.trigger.n === 0) this.cast(tech, s);
    }
  }

  companionAttack(s) {
    const c = this.combat;
    const t = this.front();
    if (!t) return;
    this.damageEnemy(t, s.atk * s.companion, null, { color: PALETTE.slate2 });
    c.companion.anim = 'attack';
    c.companion.animT = 0;
  }

  checkChakraTechniques(s) {
    const p = this.combat.player;
    if (p.chakra < s.maxChakra) return;
    const tech = this.activeTechniques().find((t) => t.trigger.type === 'chakra');
    if (tech && this.cast(tech, s)) p.chakra = 0;
  }

  cast(tech, s) {
    const c = this.combat;
    const p = c.player;
    const el = tech.element || game.state.element;
    const color = ELEMENTS[el].color;
    const fx = tech.effect;
    const alive = c.enemies.filter((e) => !e.dead);
    switch (fx.kind) {
      case 'single': {
        const t = alive[0];
        if (!t) return false;
        const crit = fx.crit || (s.critChance > 0 && Math.random() < s.critChance);
        this.damageEnemy(t, s.atk * fx.mult * (crit ? s.critMult : 1), el, { crit, color });
        c.effects.push({ type: tech.id, x: t.x + t.w / 2, y: LAYOUT.groundY - t.h / 2, t: 0, life: 0.35 });
        break;
      }
      case 'all':
        if (!alive.length) return false;
        for (const e of alive) {
          this.damageEnemy(e, s.atk * fx.mult, el, { color });
          if (fx.slow) e.slow = fx.slow;
        }
        c.effects.push({ type: tech.id, t: 0, life: 0.45 });
        break;
      case 'shield':
        p.shield = Math.max(p.shield, s.maxHp * fx.pct);
        c.effects.push({ type: tech.id, t: 0, life: 0.45 });
        break;
      case 'haste':
        p.haste = fx.attacks;
        c.effects.push({ type: tech.id, t: 0, life: 0.5 });
        break;
      default:
        return false;
    }
    c.techText = { techId: tech.id, color, t: 0, life: 1.0 };
    return true;
  }

  damageEnemy(e, raw, element, { crit = false, color = PALETTE.parch } = {}) {
    if (e.dead) return;
    const s = this.stats;
    const mult = elementMultiplier(element, e.element, s.elemBonus);
    const dmg = Math.max(1, Math.round(raw * mult * (e.isBoss ? s.bossMult : 1)));
    e.hp -= dmg;
    e.anim = 'hurt';
    e.animT = 0;
    this.combat.texts.push({
      x: e.x + e.w / 2 + (Math.random() * 6 - 3),
      y: LAYOUT.groundY - e.h - 10,
      text: formatNumber(dmg) + (crit ? '!' : ''),
      color: crit ? PALETTE.verm : mult > 1 ? PALETTE.gold : color,
      t: 0, life: 0.8,
    });
    if (e.isBoss) this.combat.shake = Math.max(this.combat.shake, 0.06);
    if (e.hp <= 0) this.killEnemy(e);
  }

  killEnemy(e) {
    const st = game.state;
    const s = this.stats;
    const c = this.combat;
    e.hp = 0;
    e.dead = true;
    e.deathT = 0;
    e.anim = 'defeat';
    const coins = Math.max(1, Math.round(BALANCE.coinReward(st.wave) * e.coinMul * s.coinMult));
    st.coins += coins;
    st.stats.coinsEarned += coins;
    st.stats.kills++;
    c.texts.push({ x: e.x + e.w / 2, y: LAYOUT.groundY - e.h - 18, text: `+${formatNumber(coins)}`, color: PALETTE.gold, t: 0, life: 1.0 });

    if (e.isBoss) {
      const iron = 3 + Math.floor(st.wave / 10);
      const scroll = 1 + Math.floor(st.wave / 20);
      st.materials.iron += iron;
      st.materials.scroll += scroll;
      st.stats.bossKills++;
      log('log.bossDefeated', { name: { key: e.nameKey }, iron, scroll }, 'boss');
      c.shake = 0.3;
    } else if (Math.random() < BALANCE.ironDropChance) {
      st.materials.iron += 1;
      c.texts.push({ x: e.x + e.w / 2, y: LAYOUT.groundY - e.h - 26, text: t('hud.iron'), color: PALETTE.slate2, t: 0, life: 1.0 });
    }

    // detriti pixel
    const el = ELEMENTS[e.element];
    for (let i = 0; i < (e.isBoss ? 16 : 7); i++) {
      c.particles.push({
        x: e.x + e.w / 2, y: LAYOUT.groundY - e.h / 2,
        vx: Math.random() * 90 - 30, vy: -60 - Math.random() * 70,
        color: i % 2 ? el.color : PALETTE.ink, t: 0, life: 0.6 + Math.random() * 0.3,
      });
    }
  }

  enemyAttack(e, s) {
    const c = this.combat;
    const p = c.player;
    const w = game.state.wave;
    const dr = s.def / (s.def + BALANCE.drBase + BALANCE.drPerWave * w);
    let dmg = Math.max(1, Math.round(e.atk * (1 - dr)));
    if (p.shield > 0) {
      const absorbed = Math.min(p.shield, dmg);
      p.shield -= absorbed;
      dmg -= absorbed;
    }
    p.hp -= dmg;
    e.anim = 'attack';
    e.animT = 0;
    if (p.anim !== 'attack') { p.anim = 'hurt'; p.animT = 0; }
    c.texts.push({
      x: LAYOUT.playerX + 8, y: LAYOUT.groundY - 28,
      text: dmg > 0 ? `-${formatNumber(dmg)}` : t('hud.shield'), color: dmg > 0 ? PALETTE.verm : PALETTE.wood2, t: 0, life: 0.7,
    });
    if (e.isBoss) c.shake = Math.max(c.shake, 0.15);
  }

  waveCleared() {
    const st = game.state;
    const c = this.combat;
    const p = c.player;
    const prev = st.wave;
    if (st.settings.autoAdvance) st.wave++;
    if (st.wave > st.maxWave) st.maxWave = st.wave;
    if (st.wave > st.bestWave) {
      const oldBest = st.bestWave;
      st.bestWave = st.wave;
      for (const tech of TECHNIQUES) {
        if (tech.unlockWave > oldBest && tech.unlockWave <= st.bestWave) log('log.newTech', { name: { key: `tech.${tech.id}` } }, 'good');
      }
      emit('change');
    }
    if (isBossWave(prev) && st.wave === 11 && st.seal.rebirths === 0) {
      log('log.rebirthReady', {}, 'seal');
    }
    p.hp = Math.min(p.maxHp, p.hp + p.maxHp * BALANCE.healOnClear);
    c.enemies = [];
    c.phase = 'advance';
    c.phaseT = 0.9;
  }

  playerDefeated() {
    const st = game.state;
    const c = this.combat;
    c.player.hp = 0;
    c.player.anim = 'defeat';
    c.player.animT = 0;
    c.phase = 'retreat';
    c.phaseT = 1.8;
    st.stats.deaths++;
    st.wave = Math.max(1, st.wave - 1);
    log('log.defeat', { n: st.wave }, 'bad');
  }
}

// ---------------------------------------------------------------
// Progresso offline
// ---------------------------------------------------------------
export function applyOfflineProgress(seconds) {
  const st = game.state;
  const report = estimateOffline(st, seconds);
  st.coins += report.coins;
  st.stats.coinsEarned += report.coins;
  st.stats.kills += report.kills;
  st.materials.iron += report.iron;
  if (report.coins > 0) emit('change');
  return report;
}
