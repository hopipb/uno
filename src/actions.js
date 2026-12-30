import { cardLabel, colorNameHe, isWild } from './rules.js';

/** @typedef {import('./deck.js').Card} Card */

/** @param {Card} card @param {string|null} chosenColor */
export function describeCard(card, chosenColor = null) {
  const color = isWild(card) ? colorNameHe(chosenColor ?? 'wild') : colorNameHe(card.color);
  return `${cardLabel(card)} · ${color}`;
}

/** @param {string} effectKey */
export function effectNoteHe(effectKey) {
  const map = {
    skip: 'התור הבא מדולג',
    reverse: 'כיוון המשחק התהפך',
    reverse2p: 'שוב תורך (דלג על היריב)',
    draw2: 'השחקן הבא לוקח 2 (אפשר לערום +2)',
    wild4: 'השחקן הבא בתור לוקח 4 — לא מי שהניח',
    drawStack: 'ערימת שליפה',
  };
  return map[effectKey] ?? '';
}