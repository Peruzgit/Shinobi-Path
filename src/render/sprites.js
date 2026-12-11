// =============================================================
// sprites.js — sprite procedurali pixel-per-pixel su canvas offscreen
// Ogni sprite è una mappa di caratteri; ogni carattere = un colore.
// =============================================================
import { PALETTE as P, ELEMENTS } from '../data/gameData.js';

export const CHAR_COLORS = {
  k: P.ink, K: P.slate0, g: P.slate1, G: P.slate2,
  h: P.wood0, w: P.wood1, W: P.wood2,
  s: P.skin, S: P.skinShade,
  m: P.moss, M: P.forest1, l: P.leaf, L: P.leafLight,
  p: P.parch, P: P.parchDark,
  b: P.cobalt, B: P.cobaltLight,
  r: P.verm, R: P.vermDark, y: P.gold,
  // 'e' / 'E' = colore dell'elemento (chiaro / scuro), risolti al build
};

// ---------------------------------------------------------------
// Mappe (16x16; boss 24x24 costruito specchiando metà sinistra)
// ---------------------------------------------------------------
const PLAYER = [
  '................',
  '.....kkkkk......',
  '....khhhhhkk....',
  '...khhhhhhhhk...',
  '..khhhhhhhhhk...',
  '.bkbbbbbbGGbk...',
  'b.khhsssssksk...',
  '...khsssssssk...',
  '....kSssssSk....',
  '...kkMmmmmMkk...',
  '..ksMmmlmmmMsk..',
  '..kSkMmmmmMkSk..',
  '...kkgggggggk...',
  '....kggkkggk....',
  '....kppk.kppk...',
  '....kkkk.kkkk...',
];
const PLAYER_ATTACK_ROWS = {
  10: '..kMMmmlmmmkssGG',
  11: '..kSkMmmmmMk.kk.',
  13: '...kggk.kggk....',
  14: '..kppk...kppk...',
  15: '..kkkk...kkkk...',
};
const PLAYER_RUN_ROWS = {
  13: '...kggk.kggk....',
  14: '..kppk...kppk...',
  15: '..kkkk...kkkk...',
};

const BANDIT = [
  '................',
  '......kkkk......',
  '.....keeeek.....',
  '....keeeeeek....',
  '....kEeeeeEk....',
  '....ksksssSk....',
  '....kKKKKKKk....',
  '.....kKKKKk.....',
  '...kkWwwwwWkk...',
  '..ksWwwyywwWsk..',
  '..kskWwwwwWksk..',
  '..kk.kwwwwk.kk..',
  '.....kggggk.....',
  '....kgk..kgk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
];
const BANDIT_ATTACK_ROWS = {
  9: 'GGGsWwwyywwWsk..',
  10: '..k.kWwwwwWksk..',
};

const WOLF = [
  '................',
  '................',
  '................',
  '................',
  '..k.k...........',
  '.kGkGk..........',
  'kGeGGGk.........',
  'kKGGgGGkkkkkk...',
  '.kGGGggggggggk.k',
  '..kkggggeeeggkgk',
  '...kggggggggggk.',
  '...kgGgggggGgk..',
  '...kgk.kk..kgk..',
  '...kgk.....kgk..',
  '...kGk.....kGk..',
  '...kkk.....kkk..',
];

const CROW = [
  '................',
  '................',
  '................',
  '......kkk.......',
  '.....kKKKk......',
  '...yykKeKKk.....',
  '.....kKKKKk..kk.',
  '....kKKKKKKkkEk.',
  '...kKKgKKKKKEEk.',
  '..kKgggKKKKKEk..',
  '..kKKggKKKKkk...',
  '...kKKKKKKk.....',
  '....kkKKkk......',
  '......y.y.......',
  '......y.y.......',
  '................',
];
const CROW_FLAP_ROWS = {
  6: '.....kKKKKk.kEk.',
  7: '....kKKKKKKkEEk.',
  8: '...kKKgKKKKKEk..',
  9: '..kKgggKKKKkk...',
};

const GOLEM = [
  '................',
  '....kkkkkkk.....',
  '...kGGGGGGGk....',
  '...kGeGGGeGk....',
  '...kgGGGGGgk....',
  '.kkkkgggggkkkk..',
  'kGGGkGGGGGkGGGk.',
  'kGgGkGeGeGkGgGk.',
  'kGgGkgGGGgkGgGk.',
  'kgggkgggggkgggk.',
  '.kkkkggggggkkk..',
  '....kgggggggk...',
  '....kggk.kggk...',
  '....kGGk.kGGk...',
  '...kgggk.kgggk..',
  '...kkkkk.kkkkk..',
];

const WISP = [
  '................',
  '........k.......',
  '.......kek......',
  '......keeek.....',
  '.....keeeeek....',
  '....keeppeeek...',
  '...keepppeeeek..',
  '...kekkeeekkek..',
  '...kekkeeekkek..',
  '...keeeeeeeeek..',
  '...keEeeeeeEek..',
  '....kEeeeeeEk...',
  '....kEEeeeEEk...',
  '.....kEkEkEk....',
  '......k.k.k.....',
  '................',
];

// Boss frontale: metà sinistra (12 colonne), specchiata → 24x24.
const BOSS_HALF = [
  '............',
  '..k.........',
  '.kWk........',
  '.kWWk....kkk',
  '..kWWk..kGGG',
  '...kWWkkGGGG',
  '....kkGGGGGG',
  '.....kGggggg',
  '.....kgKKKKK',
  '.....kKKeeKK',
  '.....kKKKKKK',
  '......kgKKkK',
  '..kkkkkkgggg',
  '.kGGGGkWWWWW',
  'kGGgGGkWwwwe',
  'kGgggGkWwwee',
  'kkkkkkkWweew',
  '.kssk.kWeeww',
  '.kSsk.kRRRRR',
  '.kkk..kgggKK',
  '......kggk..',
  '......kGGk..',
  '.....kKKKk..',
  '.....kkkkk..',
];
const BOSS = BOSS_HALF.map((r) => r + [...r].reverse().join(''));

export const SPRITE_DEFS = {
  player:    { rows: PLAYER, facing: 'right', attack: PLAYER_ATTACK_ROWS, run: PLAYER_RUN_ROWS },
  companion: { rows: PLAYER, facing: 'right', attack: PLAYER_ATTACK_ROWS, run: PLAYER_RUN_ROWS,
               swap: { h: 'K', b: 'R', m: 'g', M: 'K', l: 'G' } },
  bandit:    { rows: BANDIT, facing: 'left', attack: BANDIT_ATTACK_ROWS },
  wolf:      { rows: WOLF, facing: 'left' },
  crow:      { rows: CROW, facing: 'left', idleAlt: CROW_FLAP_ROWS },
  golem:     { rows: GOLEM, facing: 'left' },
  wisp:      { rows: WISP, facing: 'left' },
  boss:      { rows: BOSS, facing: 'left' },
};

export const BOSS_TINTS = {
  forest: {},
  bridge: { W: 'P', w: 'W' },
  canyon: { G: 'W', g: 'w', W: 'G' },
};

// ---------------------------------------------------------------
// Trasformazioni sulle mappe
// ---------------------------------------------------------------
function normalizeRows(rows) {
  const w = Math.max(...rows.map((r) => r.length));
  return rows.map((r) => r.padEnd(w, '.').slice(0, w));
}

const withRows = (rows, overrides) => rows.map((r, i) => (overrides && overrides[i] ? overrides[i] : r));

/** Respiro: la parte alta scende di 1px (toglie una riga a metà corpo). */
function breathe(rows) {
  const h = rows.length;
  const line = Math.floor(h * 0.55);
  const blank = '.'.repeat(rows[0].length);
  return rows.map((r, i) => (i === 0 ? blank : i <= line ? rows[i - 1] : r));
}

/** Lampo bianco del colpo subito: tutto tranne il contorno diventa pergamena. */
const flash = (rows) => rows.map((r) => r.replace(/[^.k]/g, 'p'));

/** Sprite steso a terra (ruotato di 90°) e appoggiato al fondo. */
function lieDown(rows, facing) {
  const h = rows.length;
  const w = rows[0].length;
  const out = [];
  for (let r = 0; r < w; r++) {
    let line = '';
    for (let c = 0; c < h; c++) {
      // player (destra) cade all'indietro → testa a sinistra; nemici al contrario
      line += facing === 'right' ? rows[c][w - 1 - r] : rows[h - 1 - c][r];
    }
    out.push(line);
  }
  let last = out.length - 1;
  while (last > 0 && /^\.+$/.test(out[last])) last--;
  const shift = out.length - 1 - last;
  const blank = '.'.repeat(out[0].length);
  return [...Array(shift).fill(blank), ...out.slice(0, out.length - shift)];
}

/** Dissolvenza a retino (checkerboard), niente alpha blending. */
const dither = (rows) => rows.map((r, y) => [...r].map((ch, x) => ((x + y) % 2 === 0 ? '.' : ch)).join(''));

const applySwap = (rows, swap) => (swap ? rows.map((r) => [...r].map((ch) => swap[ch] || ch).join('')) : rows);

// ---------------------------------------------------------------
// Build su canvas offscreen + cache
// ---------------------------------------------------------------
function rowsToCanvas(rows, element) {
  const h = rows.length;
  const w = rows[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const el = ELEMENTS[element] || ELEMENTS.earth;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (ch === '.') continue;
      ctx.fillStyle = ch === 'e' ? el.color : ch === 'E' ? el.dark : CHAR_COLORS[ch] || P.ink;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

function frameRows(def, frame, extraSwap) {
  // 1) varianti di posa sulla mappa originale, 2) swap di palette, 3) trasformazioni
  let rows = def.rows;
  if (frame === 'idle1' && def.idleAlt) rows = withRows(rows, def.idleAlt);
  if (frame === 'attack') rows = withRows(rows, def.attack);
  if (frame === 'run1') rows = withRows(rows, def.run);
  const base = normalizeRows(applySwap(applySwap(rows, def.swap), extraSwap));
  switch (frame) {
    case 'idle1': return def.idleAlt ? base : breathe(base);
    case 'hurt': return flash(base);
    case 'down0': return lieDown(base, def.facing);
    case 'down1': return dither(lieDown(base, def.facing));
    case 'ghost': return dither(base);
    default: return base;
  }
}

const cache = new Map();

/**
 * @param {string} id     chiave in SPRITE_DEFS
 * @param {string} frame  idle0 | idle1 | attack | run1 | hurt | down0 | down1 | ghost
 * @param {object} opts   { element, tint }
 */
export function getSprite(id, frame, { element = 'earth', tint = null } = {}) {
  const key = `${id}|${frame}|${element}|${tint}`;
  let c = cache.get(key);
  if (!c) {
    const def = SPRITE_DEFS[id];
    c =rowsToCanvas(frameRows(def, frame, tint ? BOSS_TINTS[tint] : null), element);
    cache.set(key, c);
  }
  return c;
}

export function spriteSize(id) {
  const rows = SPRITE_DEFS[id].rows;
  return { w: rows[0].length, h: rows.length };
}
