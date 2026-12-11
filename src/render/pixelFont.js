// =============================================================
// pixelFont.js — font bitmap 3x5, disegnato pixel per pixel
// =============================================================

// Ogni glifo: 5 righe da 3 bit.
const GLYPHS = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111',
  '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001010010',
  '8': '111101111101111', '9': '111101111001111',
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
  Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111',
  '!': '010010010000010', '+': '000010111010000', '-': '000000111000000', '.': '000000000000010',
  ':': '000010000010000', '/': '001001010100100', '%': '101001010100101', "'": '010010000000000',
  ' ': '000000000000000',
};

export const GLYPH_W = 3;
export const GLYPH_H = 5;

function normalize(text) {
  return String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
}

export function textWidth(text, scale = 1) {
  const n = normalize(text).length;
  return n === 0 ? 0 : (n * (GLYPH_W + 1) - 1) * scale;
}

function drawRaw(ctx, str, x, y, color, scale) {
  ctx.fillStyle = color;
  let cx = x;
  for (const ch of str) {
    const g = GLYPHS[ch] || GLYPHS[' '];
    for (let i = 0; i < 15; i++) {
      if (g[i] === '1') ctx.fillRect(cx + (i % 3) * scale, y + Math.floor(i / 3) * scale, scale, scale);
    }
    cx += (GLYPH_W + 1) * scale;
  }
}

/**
 * Testo pixel leggibile su qualsiasi sfondo: contorno pieno di 1px (8 direzioni)
 * più un'ombra netta in basso a destra. Nessuna sfocatura.
 */
export function drawText(ctx, text, x, y, color, { scale = 1, shadow = '#1b1f1a', outline = true, align = 'left' } = {}) {
  const str = normalize(text);
  let px = Math.floor(x);
  const py = Math.floor(y);
  if (align === 'center') px -= Math.floor(textWidth(str, scale) / 2);
  else if (align === 'right') px -= textWidth(str, scale);
  if (outline) {
    const o = '#1b1f1a';
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      drawRaw(ctx, str, px + dx * scale, py + dy * scale, o, scale);
    }
    drawRaw(ctx, str, px + scale, py + 2 * scale, o, scale);
  } else if (shadow) {
    drawRaw(ctx, str, px + scale, py + scale, shadow, scale);
  }
  drawRaw(ctx, str, px, py, color, scale);
}
