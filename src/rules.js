import { t } from './i18n.js?v=24';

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
  if (card.value === 'skip') return t('card.skip');
  if (card.value === 'reverse') return t('card.reverse');
  if (card.value === 'draw2') return '+2';
  if (card.value === 'wild') return t('card.wild');
  if (card.value === 'wild4') return '+4';
  return card.value;
}

/** @param {string} color */
export function colorNameHe(color) {
  const key = `color.${color}`;
  const localized = t(key);
  return localized === key ? color : localized;
}