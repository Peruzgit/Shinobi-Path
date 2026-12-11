// =============================================================
// gameData.js — definizioni statiche e formule di bilanciamento
// I testi visibili sono in src/i18n/i18n.js (chiavi derivate dagli id).
// =============================================================
import { t } from '../i18n/i18n.js';

/** Palette limitata (stile portatile 16-bit). Cobalto e vermiglio sono accenti. */
export const PALETTE = {
  ink: '#1b1f1a',
  forest0: '#22301f',
  forest1: '#2f4a2c',
  moss: '#4f6f3a',
  leaf: '#86a052',
  leafLight: '#bfcf86',
  wood0: '#3e2a1c',
  wood1: '#6b4528',
  wood2: '#a26d3f',
  slate0: '#2e343c',
  slate1: '#4d5763',
  slate2: '#7f8b94',
  parch: '#e9dcb4',
  parchDark: '#c4ae7c',
  skin: '#e2ae84',
  skinShade: '#b47d5a',
  skyLight: '#c9d6b0',
  skyMid: '#9fb88c',
  gold: '#d9a62e',
  cobalt: '#2d5aa0',
  cobaltLight: '#6f95cf',
  verm: '#c4412b',
  vermDark: '#7e2619',
};

// ---------------------------------------------------------------
// Elementi: ciclo Fuoco > Vento > Fulmine > Terra > Acqua > Fuoco
// ---------------------------------------------------------------
export const ELEMENTS = {
  fire:      { id: 'fire',      color: PALETTE.verm,        dark: PALETTE.vermDark, beats: 'wind' },
  wind:      { id: 'wind',      color: PALETTE.leafLight,   dark: PALETTE.leaf,     beats: 'lightning' },
  lightning: { id: 'lightning', color: PALETTE.gold,        dark: PALETTE.wood2,    beats: 'earth' },
  earth:     { id: 'earth',     color: PALETTE.wood2,       dark: PALETTE.wood0,    beats: 'water' },
  water:     { id: 'water',     color: PALETTE.cobaltLight, dark: PALETTE.cobalt,   beats: 'fire' },
};
export const ELEMENT_ORDER = ['fire', 'wind', 'lightning', 'earth', 'water'];

export function elementMultiplier(attacker, defender, bonus = 0) {
  if (!attacker || !defender) return 1;
  if (ELEMENTS[attacker].beats === defender) return 1.5 + bonus;
  if (ELEMENTS[defender].beats === attacker) return 0.75;
  return 1;
}

export function weakTo(element) {
  return ELEMENT_ORDER.find((id) => ELEMENTS[id].beats === element);
}

// ---------------------------------------------------------------
// Nemici e biomi
// ---------------------------------------------------------------
export const ENEMIES = {
  bandit: { id: 'bandit', sprite: 'bandit', hp: 1.0, atk: 1.0, interval: 1.6, coin: 1.0 },
  wolf:   { id: 'wolf',   sprite: 'wolf',   hp: 0.8, atk: 1.1, interval: 1.2, coin: 1.0 },
  crow:   { id: 'crow',   sprite: 'crow',   hp: 0.6, atk: 0.8, interval: 1.0, coin: 0.9 },
  golem:  { id: 'golem',  sprite: 'golem',  hp: 1.8, atk: 1.3, interval: 2.2, coin: 1.5 },
  wisp:   { id: 'wisp',   sprite: 'wisp',   hp: 0.9, atk: 1.0, interval: 1.4, coin: 1.1 },
};

export const BIOMES = [
  {
    id: 'forest', enemies: ['bandit', 'wolf', 'crow'], elements: ['wind', 'earth', 'fire'],
    boss: { element: 'earth', tint: 'forest' },
  },
  {
    id: 'bridge', enemies: ['bandit', 'wisp', 'crow'], elements: ['water', 'wind', 'lightning'],
    boss: { element: 'water', tint: 'bridge' },
  },
  {
    id: 'canyon', enemies: ['golem', 'wolf', 'wisp'], elements: ['earth', 'fire', 'lightning'],
    boss: { element: 'lightning', tint: 'canyon' },
  },
];

export const biomeForWave = (w) => BIOMES[Math.floor((w - 1) / 10) % BIOMES.length];
export const isBossWave = (w) => w % 10 === 0;

// ---------------------------------------------------------------
// Formule di bilanciamento
// ---------------------------------------------------------------
export const BALANCE = {
  enemyHp: (w) => Math.floor(20 * Math.pow(1.17, w - 1) + 5 * w),
  enemyAtk: (w) => 3.5 * Math.pow(1.13, w - 1),
  coinReward: (w) => Math.max(1, Math.floor(3 * Math.pow(1.13, w - 1))),
  bossHpMul: 6,
  bossAtkMul: 2.2,
  bossCoinMul: 10,
  waveSize: () => 3 + Math.floor(Math.random() * 3), // 3-5 nemici
  ironDropChance: 0.15,
  chakraPerHit: 4,
  chakraPerSec: 2,
  healOnClear: 0.3,
  drBase: 25,
  drPerWave: 5,
  /** Punti Sigillo ottenuti al Rebirth in base all'ondata massima della run. */
  sealPoints: (maxWave) => (maxWave <= 10 ? 0 : Math.floor(3 * Math.pow(maxWave / 10, 1.5))),
  rebirthMinWave: 11,
};

// ---------------------------------------------------------------
// Attributi base (Accampamento)
// ---------------------------------------------------------------
export const ATTRIBUTES = {
  atk:    { id: 'atk',    base: 10, growth: 1.15 },
  spd:    { id: 'spd',    base: 15, growth: 1.17 },
  chakra: { id: 'chakra', base: 12, growth: 1.16 },
  def:    { id: 'def',    base: 12, growth: 1.16 },
};

export function attributeCost(attrId, level, costMult = 1) {
  const a = ATTRIBUTES[attrId];
  return Math.ceil(a.base * Math.pow(a.growth, level) * costMult);
}
export function bulkAttributeCost(attrId, level, amount, costMult = 1) {
  let total = 0;
  for (let i = 0; i < amount; i++) total += attributeCost(attrId, level + i, costMult);
  return total;
}

// ---------------------------------------------------------------
// Tecniche
// ---------------------------------------------------------------
export const TECHNIQUES = [
  { id: 'fireball', element: 'fire', unlockWave: 1,
    trigger: { type: 'chakra' }, effect: { kind: 'single', mult: 4 } },
  { id: 'windblade', element: 'wind', unlockWave: 4,
    trigger: { type: 'every', n: 5 }, effect: { kind: 'all', mult: 1.2 } },
  { id: 'thunder', element: 'lightning', unlockWave: 7,
    trigger: { type: 'every', n: 4 }, effect: { kind: 'single', mult: 2.5, crit: true } },
  { id: 'rockwall', element: 'earth', unlockWave: 12,
    trigger: { type: 'chakra' }, effect: { kind: 'shield', pct: 0.35 } },
  { id: 'waterprison', element: 'water', unlockWave: 15,
    trigger: { type: 'every', n: 6 }, effect: { kind: 'all', mult: 1.0, slow: 3 } },
  { id: 'phantom', element: null, unlockWave: 22,
    trigger: { type: 'chakra' }, effect: { kind: 'haste', attacks: 6 } },
];
export const TECHNIQUES_BY_ID = Object.fromEntries(TECHNIQUES.map((t) => [t.id, t]));

export function triggerText(tech) {
  return tech.trigger.type === 'chakra' ? t('trigger.chakra') : t('trigger.every', { n: tech.trigger.n });
}

// ---------------------------------------------------------------
// Equipaggiamento (Fucina)
// ---------------------------------------------------------------
export const EQUIP_SLOTS = ['weapon', 'armor', 'accessory'];

export const EQUIPMENT = [
  // Armi
  { id: 'kunai', slot: 'weapon', cost: { coins: 50, iron: 2 }, stats: { atkFlat: 4 } },
  { id: 'tanto', slot: 'weapon', cost: { coins: 600, iron: 8 }, stats: { atkFlat: 12, crit: 0.03 } },
  { id: 'chain', slot: 'weapon', cost: { coins: 6000, iron: 20, scroll: 2 }, stats: { atkFlat: 35, atkPct: 0.1 } },
  { id: 'sealblade', slot: 'weapon', cost: { coins: 60000, iron: 45, scroll: 6 }, stats: { atkFlat: 90, atkPct: 0.25, crit: 0.05 } },
  // Protezioni
  { id: 'padded', slot: 'armor', cost: { coins: 60, iron: 2 }, stats: { defFlat: 3, hpFlat: 20 } },
  { id: 'bamboo', slot: 'armor', cost: { coins: 700, iron: 8 }, stats: { defFlat: 8, hpFlat: 60 } },
  { id: 'mail', slot: 'armor', cost: { coins: 7000, iron: 22, scroll: 2 }, stats: { defFlat: 20, hpPct: 0.15 } },
  { id: 'guardian', slot: 'armor', cost: { coins: 70000, iron: 50, scroll: 6 }, stats: { defFlat: 45, hpPct: 0.3 } },
  // Accessori
  { id: 'amulet', slot: 'accessory', cost: { coins: 80, iron: 1 }, stats: { chakraRegen: 0.15 } },
  { id: 'breeze', slot: 'accessory', cost: { coins: 900, iron: 6 }, stats: { spdPct: 0.08 } },
  { id: 'talisman', slot: 'accessory', cost: { coins: 8000, iron: 15, scroll: 2 }, stats: { coinPct: 0.25, crit: 0.02 } },
  { id: 'pearl', slot: 'accessory', cost: { coins: 80000, iron: 40, scroll: 6 }, stats: { chakraMax: 30, spdPct: 0.12, chakraRegen: 0.3 } },
];
export const EQUIPMENT_BY_ID = Object.fromEntries(EQUIPMENT.map((e) => [e.id, e]));

const PCT_STATS = new Set(['atkPct', 'crit', 'hpPct', 'chakraRegen', 'spdPct', 'coinPct']);
export function statText(stats) {
  return Object.entries(stats)
    .map(([k, v]) => t(`stat.${k}`, { v: PCT_STATS.has(k) ? Math.round(v * 100) : v }))
    .join(', ');
}

// ---------------------------------------------------------------
// Albero delle Abilità (Punti Sigillo) — 3 rami, catene lineari
// ---------------------------------------------------------------
export const SKILL_BRANCHES = ['body', 'chakra', 'camp'];

export const SKILL_TREE = [
  // Corpo
  { id: 'c_muscle', branch: 'body', max: 5, cost: 1, req: null,
    desc: (l) => ['skill.c_muscle.desc', { v: 10 * l }] },
  { id: 'c_eye', branch: 'body', max: 4, cost: 2, req: 'c_muscle',
    desc: (l) => (l <= 1 ? ['skill.c_eye.unlock'] : ['skill.c_eye.desc', { v: 8 + 3 * (l - 1) }]) },
  { id: 'c_skin', branch: 'body', max: 5, cost: 2, req: 'c_eye',
    desc: (l) => ['skill.c_skin.desc', { v: 15 * l }] },
  { id: 'c_boss', branch: 'body', max: 3, cost: 3, req: 'c_skin',
    desc: (l) => ['skill.c_boss.desc', { v: 25 * l }] },
  // Chakra
  { id: 'k_flow', branch: 'chakra', max: 5, cost: 1, req: null,
    desc: (l) => ['skill.k_flow.desc', { v: 20 * l }] },
  { id: 'k_double', branch: 'chakra', max: 1, cost: 3, req: 'k_flow',
    desc: () => ['skill.k_double.desc'] },
  { id: 'k_reso', branch: 'chakra', max: 3, cost: 2, req: 'k_double',
    desc: (l) => ['skill.k_reso.desc', { v: (1.5 + 0.15 * l).toFixed(2) }] },
  { id: 'k_comp', branch: 'chakra', max: 3, cost: 4, req: 'k_reso',
    desc: (l) => (l <= 1 ? ['skill.k_comp.unlock'] : ['skill.k_comp.desc', { v: 30 + 15 * (l - 1) }]) },
  // Accampamento
  { id: 'a_purse', branch: 'camp', max: 5, cost: 1, req: null,
    desc: (l) => ['skill.a_purse.desc', { v: 15 * l }] },
  { id: 'a_forge', branch: 'camp', max: 3, cost: 2, req: 'a_purse',
    desc: (l) => ['skill.a_forge.desc', { v: 8 * l }] },
  { id: 'a_med', branch: 'camp', max: 3, cost: 2, req: 'a_forge',
    desc: (l) => ['skill.a_med.desc', { v: 50 + 25 * l, h: 8 + 4 * l }] },
  { id: 'a_start', branch: 'camp', max: 2, cost: 4, req: 'a_med',
    desc: (l) => ['skill.a_start.desc', { v: 1 + 5 * l }] },
];
export const SKILL_BY_ID = Object.fromEntries(SKILL_TREE.map((n) => [n.id, n]));

/** Descrizione tradotta di un nodo a un dato livello. */
export const skillDesc = (node, level) => t(...node.desc(level));

export const nodeCost = (node, level) => node.cost * (level + 1);

// ---------------------------------------------------------------
// Statistiche derivate (tutte le formule del giocatore in un punto)
// ---------------------------------------------------------------
export function computeStats(state) {
  const t = (id) => state.seal.tree[id] || 0;
  const a = state.attrs;

  const eq = { atkFlat: 0, atkPct: 0, crit: 0, defFlat: 0, hpFlat: 0, hpPct: 0, chakraRegen: 0, chakraMax: 0, spdPct: 0, coinPct: 0 };
  for (const id of Object.values(state.equipment.equipped)) {
    const item = id && EQUIPMENT_BY_ID[id];
    if (!item) continue;
    for (const [k, v] of Object.entries(item.stats)) eq[k] += v;
  }

  const critUnlocked = t('c_eye') > 0;
  const atk = (8 + 3 * a.atk + eq.atkFlat) * (1 + 0.1 * t('c_muscle') + eq.atkPct);
  const aps = Math.min(6, 1.2 * (1 + 0.04 * a.spd + eq.spdPct));
  const maxChakra = 40 + 8 * a.chakra + eq.chakraMax;
  const chakraRegen = 1 + 0.04 * a.chakra + 0.2 * t('k_flow') + eq.chakraRegen;
  const def = (2 + 2 * a.def + eq.defFlat) * (1 + 0.15 * t('c_skin'));
  const maxHp = Math.round((100 + 15 * a.def + eq.hpFlat) * (1 + 0.15 * t('c_skin') + eq.hpPct));

  return {
    atk,
    aps,
    maxChakra,
    chakraRegen,
    def,
    maxHp,
    critUnlocked,
    critChance: critUnlocked ? 0.08 + 0.03 * (t('c_eye') - 1) + eq.crit : 0,
    critMult: 2,
    bossMult: 1 + 0.25 * t('c_boss'),
    elemBonus: 0.15 * t('k_reso'),
    techSlots: t('k_double') > 0 ? 2 : 1,
    companion: t('k_comp') > 0 ? 0.3 + 0.15 * (t('k_comp') - 1) : 0,
    coinMult: 1 + 0.15 * t('a_purse') + eq.coinPct,
    costMult: 1 - 0.08 * t('a_forge'),
    offlineEff: 0.5 + 0.25 * t('a_med'),
    offlineCapSec: (8 + 4 * t('a_med')) * 3600,
    startWave: 1 + 5 * t('a_start'),
  };
}

/** Stima dei guadagni offline: si "farma" l'ultima ondata completata. */
export function estimateOffline(state, seconds) {
  const s = computeStats(state);
  const effective = Math.min(seconds, s.offlineCapSec);
  const w = Math.max(1, state.wave - 1);
  const avgHit = s.atk * (1 + s.critChance * (s.critMult - 1));
  const dps = avgHit * s.aps * (1 + s.companion) * 1.15; // ~15% medio dalle tecniche
  const timePerKill = Math.max(0.5, BALANCE.enemyHp(w) / dps) + 0.35;
  const kills = Math.floor((effective * s.offlineEff) / timePerKill);
  return {
    seconds,
    effective,
    kills,
    coins: Math.floor(kills * BALANCE.coinReward(w) * s.coinMult),
    iron: Math.floor(kills * BALANCE.ironDropChance * 0.5),
  };
}

// ---------------------------------------------------------------
// Utilità di formattazione
// ---------------------------------------------------------------
const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
export function formatNumber(n) {
  n = Math.floor(n);
  if (Math.abs(n) < 1000) return String(n);
  let i = 0;
  let v = n;
  while (Math.abs(v) >= 1000 && i < SUFFIXES.length - 1) { v /= 1000; i++; }
  return (v >= 100 ? v.toFixed(0) : v.toFixed(1)).replace('.0', '') + SUFFIXES[i];
}

export function formatDuration(sec) {
  sec = Math.floor(sec);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
