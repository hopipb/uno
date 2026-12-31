import { cardLabel, colorNameHe, isWild } from './rules.js';
import { t } from './i18n.js?v=24';

/** @typedef {import('./deck.js').Card} Card */

/** @param {Card} card @param {string|null} chosenColor */
export function describeCard(card, chosenColor = null) {
  const color = isWild(card) ? colorNameHe(chosenColor ?? 'wild') : colorNameHe(card.color);
  return `${cardLabel(card)} · ${color}`;
}

/** @param {string} effectKey */
export function effectNoteHe(effectKey) {
  if (!effectKey) return '';
  const key = `effect.${effectKey}`;
  const localized = t(key);
  return localized === key ? '' : localized;
}