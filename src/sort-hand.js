/** @typedef {import('./deck.js').Card} Card */

const COLOR_ORDER = { red: 0, yellow: 1, green: 2, blue: 3, wild: 4 };

const VALUE_ORDER = {
  '0': 0,
  '1': 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  skip: 10,
  reverse: 11,
  draw2: 12,
  wild: 13,
  wild4: 14,
};

/** @param {Card} card */
function sortKey(card) {
  return `${COLOR_ORDER[card.color] ?? 9}.${String(VALUE_ORDER[card.value] ?? 99).padStart(2, '0')}`;
}

/** Original hand indices, sorted red → yellow → green → blue → wild, then by value. */
/** @param {Card[]} hand */
export function sortedHandIndices(hand) {
  return hand
    .map((card, index) => ({ card, index }))
    .sort((a, b) => sortKey(a.card).localeCompare(sortKey(b.card)))
    .map((entry) => entry.index);
}