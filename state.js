import { WORD_SETS, BOARD_SIZE, isValidBoard } from './words.js';

export const DEFAULT_COLOR = '#c8e3cf';
export const STORAGE_KEY = 'roll-and-read-v1';
export const isColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

export function freshBoard(grade) {
  return { words: WORD_SETS[grade].words.slice(0, BOARD_SIZE), colors: Array(BOARD_SIZE).fill(null) };
}

// Treat stored data as untrusted, so an old or incomplete save cannot break play.
export function restoreState(raw) {
  let stored;
  try { stored = JSON.parse(raw); } catch { stored = null; }
  const grade = Object.hasOwn(WORD_SETS, stored?.grade) ? String(stored.grade) : 'K';
  const boards = {};
  for (const level of Object.keys(WORD_SETS)) {
    const saved = stored?.boards?.[level];
    if (!saved || !isValidBoard(level, saved.words)) continue;
    boards[level] = {
      words: [...saved.words],
      colors: Array.from({ length: BOARD_SIZE }, (_, i) => isColor(saved.colors?.[i]) ? saved.colors[i].toLowerCase() : null),
    };
  }
  boards[grade] ??= freshBoard(grade);
  return { grade, color: isColor(stored?.color) ? stored.color.toLowerCase() : DEFAULT_COLOR, boards };
}

// Black or white text, selected by relative luminance for readable custom colors.
export function textColor(background) {
  const channels = background.slice(1).match(/../g).map(hex => {
    const value = parseInt(hex, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  return luminance > 0.179 ? '#000000' : '#ffffff';
}
