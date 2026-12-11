// =============================================================
// icons.js — icone retro 8x8 disegnate pixel per pixel
// Stessa palette e stessi caratteri degli sprite (vedi sprites.js).
// Mostrate nel DOM a multipli interi (16px = x2, 24px = x3).
// =============================================================
import { CHAR_COLORS } from './sprites.js';

export const ICONS = {
  coin: [
    '..kkkk..',
    '.kyyyyk.',
    'kyykkyWk',
    'kyk..kWk',
    'kyk..kWk',
    'kyWkkWWk',
    '.kWWWWk.',
    '..kkkk..',
  ],
  iron: [
    '........',
    '........',
    '..kkkkk.',
    '.kGpGGGk',
    'kGpGGGgk',
    'kGGGGggk',
    'kggggggk',
    'kkkkkkkk',
  ],
  scroll: [
    '.kkkkkk.',
    'kPppppPk',
    '.kpwwpk.',
    '.kppppk.',
    '.kpwwpk.',
    '.kppppk.',
    'kPppppPk',
    '.kkkkkk.',
  ],
  seal: [
    '..kkkk..',
    '.krrrrk.',
    'krpppprk',
    'krrprrRk',
    'krpppprk',
    'krrprrRk',
    '.kRRRRk.',
    '..kkkk..',
  ],
  shuriken: [
    '...k....',
    '..kGk...',
    '..kGk.kk',
    'kkkKGGGk',
    'kGGGKkkk',
    'kk.kGk..',
    '...kGk..',
    '....k...',
  ],
  heart: [
    '........',
    '.kk.kk..',
    'krrkrrk.',
    'krprrrk.',
    'krrrrRk.',
    '.krrRk..',
    '..kRk...',
    '...k....',
  ],
  chakra: [
    '..kkkk..',
    '.kbbbbk.',
    'kbkkkkbk',
    'kbkBBkbk',
    'kbkBkkbk',
    'kbkBBBBk',
    '.kkkkkk.',
    '........',
  ],
  fire: [
    '....k...',
    '...krk..',
    '..krrk..',
    '.krryrk.',
    '.kryyrk.',
    'krryyyrk',
    '.kryyrk.',
    '..kkkk..',
  ],
  wind: [
    'kkkkkkkk',
    'kLLLLLlk',
    '.kLLLlk.',
    '.kkLLlk.',
    '..kLLk..',
    '..kkLk..',
    '...kLk..',
    '....k...',
  ],
  lightning: [
    '...kkkk.',
    '...kyyk.',
    '..kyyk..',
    '.kyyyyk.',
    '.kkyyk..',
    '..kyk...',
    '..kk....',
    '..k.....',
  ],
  earth: [
    '........',
    '...kk...',
    '..kWWk..',
    '..kWwk..',
    '.kWWwwk.',
    '.kWwwwk.',
    'kWWwwwhk',
    'kkkkkkkk',
  ],
  water: [
    '...kk...',
    '..kBBk..',
    '..kBBk..',
    '.kBpBBk.',
    '.kBpBBk.',
    'kBBBBbbk',
    '.kBbbbk.',
    '..kkkk..',
  ],
  kunai: [
    '......kk',
    '.....kGk',
    '....kGk.',
    '.k.kGk..',
    '.kkGk...',
    '..kk....',
    '.kwkk...',
    'kwk.....',
  ],
  armor: [
    '.kk..kk.',
    'kmmkkmmk',
    'kmmmmmmk',
    'kMmmmmMk',
    '.kmmmmk.',
    '.kMmmMk.',
    '.kmmmmk.',
    '..kkkk..',
  ],
  shield: [
    'kkkkkkkk',
    'kGGGGGgk',
    'kGwwwwgk',
    'kGwWWwgk',
    'kGwwwwgk',
    '.kGwwgk.',
    '..kGgk..',
    '...kk...',
  ],
  amulet: [
    '.k....k.',
    '..k..k..',
    '...kk...',
    '..kyyk..',
    '.kyrryk.',
    '.kyrryk.',
    '..kyyk..',
    '...kk...',
  ],
  tent: [
    '...kk...',
    '..kWWk..',
    '..kWWk..',
    '.kWWhWk.',
    '.kWhhWk.',
    'kWWhhWWk',
    'kWhhhhWk',
    'kkkkkkkk',
  ],
  gear: [
    '...kk...',
    '.kkGGkk.',
    '.kGGGGk.',
    'kGGkkGGk',
    'kGGkkGGk',
    '.kGGGGk.',
    '.kkGGkk.',
    '...kk...',
  ],
};

/** Icona usata per ciascun concetto di gioco. */
export const ICON_FOR = {
  attr: { atk: 'kunai', spd: 'wind', chakra: 'chakra', def: 'shield' },
  slot: { weapon: 'kunai', armor: 'armor', accessory: 'amulet' },
  branch: { body: 'heart', chakra: 'chakra', camp: 'tent' },
  tab: { battle: 'kunai', camp: 'tent', seal: 'seal', options: 'gear' },
};

const cache = new Map();

export function iconURL(name) {
  if (cache.has(name)) return cache.get(name);
  const rows = ICONS[name] || ICONS.coin;
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 8;
  const ctx = c.getContext('2d');
  rows.forEach((row, y) => {
    for (let x = 0; x < 8; x++) {
      const ch = row[x];
      if (!ch || ch === '.') continue;
      ctx.fillStyle = CHAR_COLORS[ch] || CHAR_COLORS.k;
      ctx.fillRect(x, y, 1, 1);
    }
  });
  const url = c.toDataURL('image/png');
  cache.set(name, url);
  return url;
}

/** <img> pixelato a dimensione intera (multiplo di 8). */
export function icon(name, size = 16, title = '') {
  const img = document.createElement('img');
  img.src = iconURL(name);
  img.width = size;
  img.height = size;
  img.alt = '';
  img.className = 'icon';
  img.draggable = false;
  if (title) img.title = title;
  return img;
}
