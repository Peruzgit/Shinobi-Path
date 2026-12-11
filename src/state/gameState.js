// =============================================================
// gameState.js — stato centralizzato, persistenza, Rebirth, acquisti
// =============================================================
import {
  ATTRIBUTES, BALANCE, EQUIPMENT_BY_ID, ELEMENTS, SKILL_BY_ID, TECHNIQUES_BY_ID,
  bulkAttributeCost, computeStats, nodeCost,
} from '../data/gameData.js';
import { detectLang, LANGS, setLang } from '../i18n/i18n.js';

const SAVE_KEY = 'sentiero-shinobi-save-v1';
const SAVE_VERSION = 1;

// ---------------------------------------------------------------
// Mini event bus
// ---------------------------------------------------------------
const listeners = new Map();
export function on(evt, fn) {
  if (!listeners.has(evt)) listeners.set(evt, new Set());
  listeners.get(evt).add(fn);
  return () => listeners.get(evt).delete(fn);
}
export function emit(evt, data) {
  const set = listeners.get(evt);
  if (set) for (const fn of set) fn(data);
}
/** I log sono chiavi i18n: la UI li traduce al momento (anche dopo un cambio lingua). */
export const log = (key, params = {}, kind = 'info') => emit('log', { key, params, kind });

// ---------------------------------------------------------------
// Stato
// ---------------------------------------------------------------
export function createDefaultState() {
  const now = Date.now();
  return {
    version: SAVE_VERSION,
    createdAt: now,
    lastSave: now,
    wave: 1,
    maxWave: 1, // ondata massima della run corrente
    bestWave: 1, // record assoluto (sblocca tecniche)
    coins: 0,
    materials: { iron: 0, scroll: 0 },
    attrs: { atk: 0, spd: 0, chakra: 0, def: 0 },
    element: 'fire',
    techniques: { equipped: ['fireball', null] },
    equipment: { owned: [], equipped: { weapon: null, armor: null, accessory: null } },
    seal: { points: 0, totalEarned: 0, rebirths: 0, tree: {} },
    settings: { buyAmount: 1, autoAdvance: true, lang: detectLang() },
    stats: { kills: 0, bossKills: 0, coinsEarned: 0, playTime: 0, deaths: 0 },
  };
}

export const game = { state: createDefaultState() };

export const stats = () => computeStats(game.state);

// ---------------------------------------------------------------
// Sanitizzazione (usata in load e import)
// ---------------------------------------------------------------
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function mergeInto(target, src) {
  for (const key of Object.keys(target)) {
    if (!(key in src)) continue;
    const tv = target[key];
    const sv = src[key];
    if (isPlainObject(tv)) {
      if (isPlainObject(sv)) mergeInto(tv, sv);
    } else if (Array.isArray(tv)) {
      if (Array.isArray(sv)) target[key] = sv.slice();
    } else if (tv === null) {
      if (sv === null || typeof sv === 'string') target[key] = sv;
    } else if (typeof tv === 'number') {
      if (typeof sv === 'number' && Number.isFinite(sv)) target[key] = sv;
    } else if (typeof tv === typeof sv) {
      target[key] = sv;
    }
  }
}

function sanitize(raw) {
  const s = createDefaultState();
  if (!isPlainObject(raw)) return s;
  mergeInto(s, raw);

  // albero: dizionario libero → filtra nodi validi
  const tree = {};
  const rawTree = raw.seal && isPlainObject(raw.seal.tree) ? raw.seal.tree : {};
  for (const [id, lvl] of Object.entries(rawTree)) {
    const node = SKILL_BY_ID[id];
    if (node && Number.isFinite(lvl)) tree[id] = Math.max(0, Math.min(node.max, Math.floor(lvl)));
  }
  s.seal.tree = tree;

  // limiti numerici
  s.wave = Math.max(1, Math.floor(s.wave));
  s.maxWave = Math.max(s.wave, Math.floor(s.maxWave));
  s.bestWave = Math.max(s.maxWave, Math.floor(s.bestWave));
  s.coins = Math.max(0, s.coins);
  for (const k of Object.keys(s.materials)) s.materials[k] = Math.max(0, Math.floor(s.materials[k]));
  for (const k of Object.keys(s.attrs)) s.attrs[k] = Math.max(0, Math.floor(s.attrs[k]));
  if (!ELEMENTS[s.element]) s.element = 'fire';

  s.techniques.equipped = [0, 1].map((i) => {
    const id = s.techniques.equipped[i];
    return typeof id === 'string' && TECHNIQUES_BY_ID[id] ? id : null;
  });
  s.equipment.owned = s.equipment.owned.filter((id) => typeof id === 'string' && EQUIPMENT_BY_ID[id]);
  for (const slot of Object.keys(s.equipment.equipped)) {
    const id = s.equipment.equipped[slot];
    if (id && (!s.equipment.owned.includes(id) || EQUIPMENT_BY_ID[id].slot !== slot)) s.equipment.equipped[slot] = null;
  }
  s.settings.buyAmount = s.settings.buyAmount === 10 ? 10 : 1;
  if (!LANGS[s.settings.lang]) s.settings.lang = detectLang();
  s.version = SAVE_VERSION;
  return s;
}

// ---------------------------------------------------------------
// Persistenza
// ---------------------------------------------------------------
function storage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function saveGame() {
  game.state.lastSave = Date.now();
  const ls = storage();
  if (!ls) return false;
  try {
    ls.setItem(SAVE_KEY, JSON.stringify(game.state));
    return true;
  } catch (err) {
    console.warn('Salvataggio fallito', err);
    return false;
  }
}

/** Carica da localStorage. Restituisce i secondi trascorsi dall'ultimo salvataggio (0 se nuovo). */
export function loadGame() {
  const ls = storage();
  const raw = ls && ls.getItem(SAVE_KEY);
  if (!raw) return { loaded: false, elapsed: 0 };
  try {
    game.state = sanitize(JSON.parse(raw));
    setLang(game.state.settings.lang);
    const elapsed = Math.max(0, (Date.now() - game.state.lastSave) / 1000);
    return { loaded: true, elapsed };
  } catch (err) {
    console.warn('Salvataggio corrotto, nuova partita', err);
    return { loaded: false, elapsed: 0 };
  }
}

export function exportSave() {
  game.state.lastSave = Date.now();
  return JSON.stringify(game.state, null, 2);
}

export function importSave(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'err.json' };
  }
  if (!isPlainObject(parsed) || typeof parsed.wave !== 'number' || !isPlainObject(parsed.seal)) {
    return { ok: false, error: 'err.format' };
  }
  game.state = sanitize(parsed);
  game.state.lastSave = Date.now(); // niente ricompense offline da import
  setLang(game.state.settings.lang);
  saveGame();
  emit('reset');
  emit('lang');
  log('log.imported', {}, 'good');
  return { ok: true };
}

export function hardReset() {
  const ls = storage();
  if (ls) ls.removeItem(SAVE_KEY);
  const lang = game.state.settings.lang; // la lingua sopravvive al reset
  game.state = createDefaultState();
  game.state.settings.lang = lang;
  saveGame();
  emit('reset');
  log('log.newGame');
}

// ---------------------------------------------------------------
// Azioni di gioco
// ---------------------------------------------------------------
/** structural=false: cambia solo valori (la UI non ricostruisce la scheda). */
const changed = (structural = true) => emit('change', { structural });

export function setElement(id) {
  if (!ELEMENTS[id]) return;
  game.state.element = id;
  changed();
}

export function setBuyAmount(n) {
  game.state.settings.buyAmount = n === 10 ? 10 : 1;
  changed();
}

export function setLanguage(lang) {
  if (!LANGS[lang]) return;
  game.state.settings.lang = lang;
  setLang(lang);
  saveGame();
  emit('lang');
  changed();
}

export function setAutoAdvance(v) {
  game.state.settings.autoAdvance = !!v;
  changed();
}

export function attributePrice(attrId, amount) {
  return bulkAttributeCost(attrId, game.state.attrs[attrId], amount, stats().costMult);
}

export function buyAttribute(attrId, amount) {
  if (!ATTRIBUTES[attrId]) return false;
  const price = attributePrice(attrId, amount);
  if (game.state.coins < price) return false;
  game.state.coins -= price;
  game.state.attrs[attrId] += amount;
  changed(false);
  return true;
}

export function canAfford(cost) {
  const s = game.state;
  return s.coins >= (cost.coins || 0)
    && s.materials.iron >= (cost.iron || 0)
    && s.materials.scroll >= (cost.scroll || 0);
}

export function forgeItem(id) {
  const item = EQUIPMENT_BY_ID[id];
  const s = game.state;
  if (!item || s.equipment.owned.includes(id) || !canAfford(item.cost)) return false;
  s.coins -= item.cost.coins || 0;
  s.materials.iron -= item.cost.iron || 0;
  s.materials.scroll -= item.cost.scroll || 0;
  s.equipment.owned.push(id);
  s.equipment.equipped[item.slot] = id; // equipaggia subito
  log('log.forged', { name: { key: `item.${id}` } }, 'good');
  changed();
  return true;
}

export function equipItem(id) {
  const item = EQUIPMENT_BY_ID[id];
  if (!item || !game.state.equipment.owned.includes(id)) return false;
  game.state.equipment.equipped[item.slot] = id;
  changed();
  return true;
}

export function isTechniqueUnlocked(id) {
  const t = TECHNIQUES_BY_ID[id];
  return !!t && game.state.bestWave >= t.unlockWave;
}

export function equipTechnique(slot, id) {
  const eq = game.state.techniques.equipped;
  if (slot < 0 || slot > 1) return false;
  if (slot >= stats().techSlots) return false;
  if (id !== null && !isTechniqueUnlocked(id)) return false;
  const other = eq.indexOf(id);
  if (id !== null && other !== -1 && other !== slot) eq[other] = eq[slot]; // scambio
  eq[slot] = id;
  changed();
  return true;
}

export function nodeState(id) {
  const node = SKILL_BY_ID[id];
  const tree = game.state.seal.tree;
  const level = tree[id] || 0;
  const reqMet = !node.req || (tree[node.req] || 0) > 0;
  const maxed = level >= node.max;
  const cost = maxed ? 0 : nodeCost(node, level);
  return { node, level, reqMet, maxed, cost, affordable: reqMet && !maxed && game.state.seal.points >= cost };
}

export function buyNode(id) {
  const ns = nodeState(id);
  if (!ns.affordable) return false;
  game.state.seal.points -= ns.cost;
  game.state.seal.tree[id] = ns.level + 1;
  log('log.node', { name: { key: `skill.${id}` }, lvl: ns.level + 1 }, 'good');
  changed();
  return true;
}

// ---------------------------------------------------------------
// Rebirth — "Rituale del Sigillo"
// ---------------------------------------------------------------
export const canRebirth = () => game.state.maxWave >= BALANCE.rebirthMinWave;
export const rebirthReward = () => BALANCE.sealPoints(game.state.maxWave);

export function performRebirth() {
  if (!canRebirth()) return false;
  const s = game.state;
  const gained = rebirthReward();
  s.seal.points += gained;
  s.seal.totalEarned += gained;
  s.seal.rebirths += 1;
  const start = stats().startWave;
  s.wave = start;
  s.maxWave = start;
  s.coins = 0;
  s.attrs = { atk: 0, spd: 0, chakra: 0, def: 0 };
  // Equipaggiamento, materiali, tecniche e albero sono permanenti.
  saveGame();
  emit('reset');
  log('log.rebirth', { n: gained }, 'seal');
  return gained;
}
