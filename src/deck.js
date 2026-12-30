/** @typedef {{ id: string, color: string, value: string }} Card */

const COLORS = ['red', 'yellow', 'green', 'blue'];
const NUMBERS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const ACTIONS = ['skip', 'reverse', 'draw2'];

let nextId = 0;

function makeCard(color, value) {
  return { id: `c${nextId++}`, color, value };
}

/** @returns {Card[]} */
export function createDeck() {
  nextId = 0;
  /** @type {Card[]} */
  const deck = [];

  for (const color of COLORS) {
    deck.push(makeCard(color, '0'));
    for (const n of NUMBERS.slice(1)) {
      deck.push(makeCard(color, n), makeCard(color, n));
    }
    for (const action of ACTIONS) {
      deck.push(makeCard(color, action), makeCard(color, action));
    }
  }

  for (let i = 0; i < 4; i++) {
    deck.push(makeCard('wild', 'wild'));
    deck.push(makeCard('wild', 'wild4'));
  }

  return deck;
}

/** @param {Card[]} deck */
export function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export { COLORS };