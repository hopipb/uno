import { COLORS } from './deck.js';
import { isWild } from './rules.js';
import { difficultyLabel } from './i18n.js?v=24';

/** @typedef {'easy'|'medium'|'hard'} Difficulty */

/** @param {string} value */
export function normalizeDifficulty(value) {
  if (value === 'easy' || value === 'hard') return value;
  return 'medium';
}

/** @param {string} d */
export function difficultyLabelHe(d) {
  return difficultyLabel(d);
}

/**
 * @typedef {object} BotContext
 * @property {import('./deck.js').Card[]} hand
 * @property {number[]} playable
 * @property {string|null} activeColor
 * @property {import('./deck.js').Card} topCard
 * @property {{ handLength: number, isHuman: boolean }[]} players
 * @property {number} currentIndex
 * @property {number} direction
 * @property {number} drawStack
 */

/** @param {BotContext} ctx @param {number} steps */
function nextIndex(ctx, steps = 1) {
  const n = ctx.players.length;
  return ((ctx.currentIndex + steps * ctx.direction) % n + n) % n;
}

/** @param {import('./deck.js').Card[]} hand @param {string} color */
function countColor(hand, color) {
  return hand.filter((c) => c.color === color).length;
}

/** @param {Difficulty} difficulty @param {BotContext} ctx */
export function shouldBotStackDraw2(difficulty, ctx) {
  const has = ctx.playable.some((i) => ctx.hand[i].value === 'draw2');
  if (!has) return false;
  if (difficulty === 'easy') return Math.random() < 0.45;
  return true;
}

/** @param {Difficulty} difficulty @param {BotContext} ctx */
export function chooseBotCardIndex(difficulty, ctx) {
  const { hand, playable } = ctx;
  if (playable.length === 0) return -1;

  if (difficulty === 'easy') {
    return playable[Math.floor(Math.random() * playable.length)];
  }

  if (difficulty === 'medium') {
    const prefer = ['wild4', 'wild', 'draw2', 'skip', 'reverse'];
    for (const v of prefer) {
      const found = playable.find((i) => hand[i].value === v);
      if (found !== undefined) return found;
    }
    return playable[0];
  }

  const victimIdx = nextIndex(ctx, 1);
  const victimCards = ctx.players[victimIdx]?.handLength ?? 7;
  const color = ctx.activeColor ?? ctx.topCard.color;
  const richActive = countColor(hand, color);

  let bestIdx = playable[0];
  let bestScore = -Infinity;

  for (const i of playable) {
    const card = hand[i];
    let score = 0;

    if (ctx.drawStack > 0 && card.value === 'draw2') score += 25;

    if (card.value === 'skip' && victimCards <= 3) score += 12;
    if (card.value === 'draw2' && victimCards <= 4) score += 10;
    if (card.value === 'wild4' && victimCards >= 5 && ctx.drawStack === 0) score += 9;

    if (!isWild(card)) {
      if (card.color === color) score += 6;
      else score += 3 - countColor(hand, card.color);
    }

    if (card.value === ctx.topCard.value && !isWild(card)) score += 2;

    if (isWild(card) && richActive >= 3 && ctx.drawStack === 0) score -= 4;
    if (isWild(card) && richActive <= 1) score += 5;

    if (card.value === 'reverse' && ctx.players.length === 2 && victimCards <= 3) score += 7;

    if (Math.random() < 0.03) score += 0.5;

    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  return bestIdx;
}

/** @param {Difficulty} difficulty @param {BotContext} ctx */
export function chooseBotWildColor(difficulty, ctx) {
  const counts = Object.fromEntries(COLORS.map((c) => [c, countColor(ctx.hand, c)]));

  if (difficulty === 'easy') {
    const options = COLORS.filter((c) => counts[c] > 0);
    const pool = options.length ? options : COLORS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  if (difficulty === 'medium' || difficulty === 'hard') {
    let best = COLORS[0];
    let bestCount = -1;
    for (const c of COLORS) {
      if (counts[c] > bestCount) {
        bestCount = counts[c];
        best = c;
      }
    }
    if (difficulty === 'hard' && ctx.activeColor && counts[ctx.activeColor] === bestCount) {
      return ctx.activeColor;
    }
    return best;
  }

  return COLORS[0];
}

/** @param {import('./game.js').UnoGame} game @param {import('./game.js').Player} player */
export function buildBotContext(game, player) {
  return {
    hand: player.hand,
    playable: game.playableIndices(player),
    activeColor: game.activeColor,
    topCard: game.topCard,
    players: game.players.map((p) => ({ handLength: p.hand.length, isHuman: p.isHuman })),
    currentIndex: game.currentIndex,
    direction: game.direction,
    drawStack: game.drawStack,
  };
}