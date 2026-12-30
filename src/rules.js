/** @typedef {import('./deck.js').Card} Card */

/** @param {Card} card */
export function isWild(card) {
  return card.color === 'wild';
}

/**
 * @param {Card} card
 * @param {Card} top
 * @param {string|null} activeColor
 * @param {number} drawStack
 */
export function canPlayCard(card, top, activeColor, drawStack) {
  if (drawStack > 0) {
    return card.value === 'draw2';
  }
  if (isWild(card)) return true;
  const color = activeColor ?? top.color;
  if (card.color === color) return true;
  if (card.value === top.value) return true;
  if (isWild(top) && card.color === activeColor) return true;
  return false;
}

/** @param {Card} card */
export function cardLabel(card) {
  if (card.value === 'skip') return 'דלג';
  if (card.value === 'reverse') return 'הפוך';
  if (card.value === 'draw2') return '+2';
  if (card.value === 'wild') return 'פראי';
  if (card.value === 'wild4') return '+4';
  return card.value;
}

/** @param {string} color */
export function colorNameHe(color) {
  const map = { red: 'אדום', yellow: 'צהוב', green: 'ירוק', blue: 'כחול', wild: 'פראי' };
  return map[color] ?? color;
}