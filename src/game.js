import { createDeck, shuffle, COLORS } from './deck.js';
import { canPlayCard, isWild } from './rules.js';
import { describeCard, effectNoteHe } from './actions.js';
import {
  normalizeDifficulty,
  shouldBotStackDraw2,
  chooseBotCardIndex,
  chooseBotWildColor,
  buildBotContext,
  difficultyLabelHe,
} from './bot-ai.js';
import { t, humanPlayerName, botPlayerName } from './i18n.js?v=24';

/** @typedef {import('./deck.js').Card} Card */

/** @typedef {{ id: number, name: string, hand: Card[], isHuman: boolean, saidUno: boolean, pyramidLevel: number }} Player */

const BOT_THINK_MS = 650;
const REVEAL_MS = 750;
const PYRAMID_START = 8;

export class UnoGame {
  constructor() {
    this.players = [];
    this.drawPile = [];
    this.discardPile = [];
    this.currentIndex = 0;
    this.direction = 1;
    this.activeColor = null;
    this.drawStack = 0;
    /** Player who must draw after +2/+4 (next in turn order). */
    this.drawStackTargetIndex = -1;
    this.phase = 'idle';
    this.winner = null;
    this.humanMustDraw = false;
    this.drawnThisTurn = false;
    this.listeners = new Set();
    /** @type {ReturnType<typeof setTimeout> | null} */
    this.paceTimerId = null;
    this.turnSeq = 0;
    this.busy = false;
    /** @type {'waiting'|'thinking'|'showing'} */
    this.turnPhase = 'waiting';
    this.lastActorIndex = -1;
    /** @type {{ type: string, text: string, playerIndex: number, card?: Card } | null} */
    this.lastAction = null;
    /** @type {{ text: string, playerIndex: number }[]} */
    this.actionLog = [];
    /** @type {import('./bot-ai.js').Difficulty} */
    this.difficulty = 'medium';
  }

  clearPaceTimer() {
    if (this.paceTimerId != null) {
      clearTimeout(this.paceTimerId);
      this.paceTimerId = null;
    }
  }

  /** @param {(state: object) => void} fn */
  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) fn(snap);
  }

  pushLog(text, playerIndex) {
    this.actionLog.unshift({ text, playerIndex });
    if (this.actionLog.length > 8) this.actionLog.length = 8;
  }

  localizePlayerNames() {
    if (!this.players.length) return;
    let winnerId = null;
    if (this.winner) {
      const prev = this.players.find((p) => p.name === this.winner);
      if (prev) winnerId = prev.id;
    }
    for (const p of this.players) {
      if (p.isHuman) p.name = humanPlayerName();
      else p.name = botPlayerName(p.id);
    }
    if (winnerId != null) {
      const w = this.players.find((p) => p.id === winnerId);
      if (w) this.winner = w.name;
    }
  }

  /** @param {Player} player */
  playerIndex(player) {
    return this.players.indexOf(player);
  }

  /** @param {number} ms @param {() => void} fn */
  schedulePaced(ms, fn) {
    this.clearPaceTimer();
    const seq = this.turnSeq;
    this.busy = true;
    this.paceTimerId = setTimeout(() => {
      this.paceTimerId = null;
      if (seq !== this.turnSeq) return;
      fn();
    }, ms);
  }

  /** @param {number} opponentCount 1–3 @param {string} [difficulty] */
  start(opponentCount, difficulty = 'medium') {
    this.difficulty = normalizeDifficulty(difficulty);
    this.players = [
      { id: 0, name: humanPlayerName(), hand: [], isHuman: true, saidUno: false, pyramidLevel: PYRAMID_START },
    ];
    for (let i = 0; i < opponentCount; i++) {
      this.players.push({
        id: i + 1,
        name: botPlayerName(i + 1),
        hand: [],
        isHuman: false,
        saidUno: false,
        pyramidLevel: PYRAMID_START,
      });
    }

    this.drawPile = shuffle(createDeck());
    this.discardPile = [];
    this.direction = 1;
    this.drawStack = 0;
    this.drawStackTargetIndex = -1;
    this.winner = null;
    this.phase = 'playing';
    this.humanMustDraw = false;
    this.drawnThisTurn = false;
    this.clearPaceTimer();
    this.turnSeq = 0;
    this.busy = false;
    this.turnPhase = 'waiting';
    this.lastActorIndex = -1;
    this.lastAction = null;
    this.actionLog = [];

    for (let r = 0; r < PYRAMID_START; r++) {
      for (const p of this.players) {
        p.hand.push(this.takeFromDrawPile());
      }
    }

    let starter = this.takeFromDrawPile();
    while (isWild(starter) || starter.value === 'draw2' || starter.value === 'wild4') {
      this.drawPile.unshift(starter);
      starter = this.takeFromDrawPile();
    }
    this.discardPile.push(starter);
    this.activeColor = starter.color;
    this.currentIndex = 0;
    this.pushLog(t('log.opening', { card: describeCard(starter) }), -1);
    this.pushLog(t('log.difficulty', { level: difficultyLabelHe(this.difficulty) }), -1);
    this.emit();
  }

  takeFromDrawPile() {
    if (this.drawPile.length === 0) this.recycleDiscard();
    if (this.drawPile.length === 0) throw new Error('no cards');
    return this.drawPile.pop();
  }

  recycleDiscard() {
    const top = this.discardPile.pop();
    if (!top || this.discardPile.length === 0) return;
    this.drawPile = shuffle([...this.discardPile]);
    this.discardPile = [top];
  }

  get currentPlayer() {
    return this.players[this.currentIndex];
  }

  /** @param {number} [from] @param {number} [steps] */
  nextPlayerIndex(from = this.currentIndex, steps = 1) {
    const n = this.players.length;
    return ((from + steps * this.direction) % n + n) % n;
  }

  get topCard() {
    return this.discardPile[this.discardPile.length - 1];
  }

  getSnapshot() {
    const top = this.topCard;
    const wildColorPick =
      top && isWild(top) && this.activeColor && COLORS.includes(this.activeColor)
        ? this.activeColor
        : null;

    return {
      players: this.players.map((p) => ({
        ...p,
        hand: p.isHuman ? [...p.hand] : p.hand.length,
        pyramidLevel: p.pyramidLevel,
      })),
      pyramidStart: PYRAMID_START,
      drawCount: this.drawPile.length,
      topCard: this.topCard,
      activeColor: this.activeColor,
      currentIndex: this.currentIndex,
      direction: this.direction,
      drawStack: this.drawStack,
      drawStackTargetIndex: this.drawStackTargetIndex,
      phase: this.phase,
      winner: this.winner,
      humanMustDraw: this.humanMustDraw,
      drawnThisTurn: this.drawnThisTurn,
      busy: this.busy,
      turnPhase: this.turnPhase,
      lastActorIndex: this.lastActorIndex,
      lastAction: this.lastAction,
      actionLog: [...this.actionLog],
      difficulty: this.difficulty,
      wildColorPick,
    };
  }

  /** @param {Player} player */
  playableIndices(player) {
    const top = this.topCard;
    const indices = [];
    player.hand.forEach((card, i) => {
      if (canPlayCard(card, top, this.activeColor, this.drawStack)) indices.push(i);
    });
    return indices;
  }

  humanUnoRequired(player) {
    return player.isHuman && player.hand.length === 2 && !player.saidUno;
  }

  /** @param {number} handIndex */
  humanPlay(handIndex) {
    if (this.busy) return { ok: false, reason: t('err.busy') };
    if (this.phase !== 'playing' || !this.currentPlayer.isHuman) return { ok: false, reason: t('err.notYourTurn') };
    const p = this.currentPlayer;
    if (this.humanUnoRequired(p)) {
      return { ok: false, reason: t('err.unoFirst') };
    }
    if (!this.playableIndices(p).includes(handIndex)) return { ok: false, reason: t('err.illegalCard') };

    const card = p.hand[handIndex];
    if (isWild(card)) return { ok: false, needWildColor: true, handIndex };

    this.applyPlay(p, card, handIndex, card.color);
    return { ok: true };
  }

  /** @param {number} handIndex @param {string} chosenColor */
  humanPlayWild(handIndex, chosenColor) {
    if (this.busy) return { ok: false, reason: t('err.busy') };
    if (!COLORS.includes(chosenColor)) return { ok: false };
    const p = this.currentPlayer;
    if (this.humanUnoRequired(p)) {
      return { ok: false, reason: t('err.unoFirst') };
    }
    const card = p.hand[handIndex];
    if (!card || !isWild(card)) return { ok: false };
    this.applyPlay(p, card, handIndex, chosenColor);
    return { ok: true };
  }

  humanDraw() {
    if (this.busy) return { ok: false, reason: t('err.busy') };
    if (this.phase !== 'playing' || !this.currentPlayer.isHuman) return { ok: false };
    const p = this.currentPlayer;

    if (this.drawStack > 0) {
      const n = this.drawStack;
      this.giveCards(p, n);
      this.drawStack = 0;
      this.drawStackTargetIndex = -1;
      this.humanMustDraw = false;
      this.drawnThisTurn = false;
      this.noteDraw(p, n);
      this.schedulePassAfterReveal();
      return { ok: true };
    }

    if (this.humanMustDraw) {
      this.humanMustDraw = false;
      this.drawnThisTurn = false;
      this.notePass(p);
      this.schedulePassAfterReveal();
      return { ok: true };
    }

    if (this.drawnThisTurn) return { ok: false, reason: t('err.alreadyDrew') };
    if (this.playableIndices(p).length > 0) return { ok: false, reason: t('err.mustPlayInHand') };

    const drawn = this.takeFromDrawPile();
    p.hand.push(drawn);
    this.drawnThisTurn = true;
    this.humanMustDraw = true;
    if (p.hand.length > 2) p.saidUno = false;
    this.noteDraw(p, 1);
    this.turnPhase = 'showing';
    this.lastActorIndex = 0;
    this.busy = false;
    this.emit();
    return { ok: true, drawn };
  }

  humanSayUno() {
    if (this.busy) return;
    const p = this.players[0];
    if (p.hand.length === 2) {
      p.saidUno = true;
      this.pushLog(t('log.uno'), 0);
      this.lastAction = { type: 'uno', text: 'UNO!', playerIndex: 0 };
      this.emit();
    }
  }

  /** @param {Player} player @param {Card} card @param {number} index @param {string} color */
  applyPlay(player, card, index, color) {
    player.hand.splice(index, 1);
    this.discardPile.push(card);
    this.activeColor = isWild(card) ? color : card.color;
    this.drawnThisTurn = false;
    this.humanMustDraw = false;
    player.saidUno = false;

    const idx = this.playerIndex(player);
    const { extraSkips, effectKey } = this.resolveCardEffect(card);

    let text = t('log.played', { name: player.name, card: describeCard(card, color) });
    const note = effectNoteHe(effectKey);
    if (note) text += ` (${note})`;
    this.lastActorIndex = idx;
    this.turnPhase = 'showing';
    this.lastAction = { type: 'play', text, playerIndex: idx, card: { ...card } };
    this.pushLog(text, idx);

    if (player.hand.length === 0) {
      if (player.pyramidLevel > 1) {
        const completed = player.pyramidLevel;
        player.pyramidLevel = completed - 1;
        const dealCount = player.pyramidLevel;
        for (let i = 0; i < dealCount; i++) {
          player.hand.push(this.takeFromDrawPile());
        }
        const stepText = t('log.pyramid', {
          name: player.name,
          completed,
          deal: dealCount,
        });
        this.lastAction = { type: 'pyramid', text: stepText, playerIndex: idx };
        this.pushLog(stepText, idx);
        this.emit();
        this.schedulePaced(REVEAL_MS * 1.25, () => this.passTurnInternal(extraSkips));
        return;
      }
      this.winner = player.name;
      this.phase = 'ended';
      this.busy = false;
      this.pushLog(t('log.win', { name: player.name }), idx);
      this.emit();
      return;
    }

    this.emit();
    this.schedulePaced(REVEAL_MS, () => this.passTurnInternal(extraSkips));
  }

  /** @param {Card} card */
  resolveCardEffect(card) {
    const count = this.players.length;
    let extraSkips = 0;
    /** @type {string} */
    let effectKey = '';

    if (card.value === 'reverse') {
      if (count === 2) {
        this.drawStack = 0;
        extraSkips = 1;
        effectKey = 'reverse2p';
      } else {
        this.direction *= -1;
        effectKey = 'reverse';
      }
    } else if (card.value === 'skip') {
      extraSkips = 1;
      effectKey = 'skip';
    } else if (card.value === 'draw2') {
      this.drawStack += 2;
      this.drawStackTargetIndex = this.nextPlayerIndex(this.currentIndex, 1);
      extraSkips = 0;
      effectKey = 'draw2';
    } else if (card.value === 'wild4') {
      this.drawStack += 4;
      this.drawStackTargetIndex = this.nextPlayerIndex(this.currentIndex, 1);
      extraSkips = 0;
      effectKey = 'wild4';
    } else if (card.value === 'wild') {
      effectKey = '';
    } else {
      this.drawStack = 0;
      this.drawStackTargetIndex = -1;
    }

    return { extraSkips, effectKey };
  }

  schedulePassAfterReveal() {
    this.turnPhase = 'showing';
    this.emit();
    this.schedulePaced(REVEAL_MS, () => this.passTurnInternal(0));
  }

  /** @param {number} extraSkips */
  passTurnInternal(extraSkips = 0) {
    this.turnSeq++;
    this.clearPaceTimer();
    this.drawnThisTurn = false;

    if (this.phase === 'ended') return;

    if (this.drawStack > 0 && this.drawStackTargetIndex >= 0) {
      this.currentIndex = this.drawStackTargetIndex;
      const debtor = this.currentPlayer;
      if (debtor.isHuman) {
        this.turnPhase = 'waiting';
        this.busy = false;
        this.emit();
        return;
      }
      this.beginComputerTurn();
      return;
    }

    const steps = 1 + extraSkips;
    const n = this.players.length;
    this.currentIndex = ((this.currentIndex + steps * this.direction) % n + n) % n;

    const next = this.currentPlayer;
    if (!next.isHuman) {
      this.beginComputerTurn();
    } else {
      this.turnPhase = 'waiting';
      this.busy = false;
      this.emit();
    }
  }

  /** +2 / +4: only the current player (next after the card was played) draws, then turn ends. */
  /** @param {Player} player */
  fulfillDrawPenalty(player) {
    const n = this.drawStack;
    const idx = this.playerIndex(player);
    const text =
      n === 2
        ? t('log.penalty2', { name: player.name })
        : n === 4
          ? t('log.penalty4', { name: player.name })
          : t('log.penaltyN', { name: player.name, n });
    this.lastActorIndex = idx;
    this.turnPhase = 'showing';
    this.busy = true;
    this.lastAction = { type: 'draw', text, playerIndex: idx };
    this.pushLog(text, idx);
    this.emit();
    const pause = player.isHuman ? REVEAL_MS : BOT_THINK_MS + REVEAL_MS;
    this.schedulePaced(pause, () => {
      this.giveCards(player, n);
      this.drawStack = 0;
      this.drawStackTargetIndex = -1;
      this.pushLog(t('log.received', { name: player.name, n }), idx);
      this.schedulePassAfterReveal();
    });
  }

  beginComputerTurn() {
    const p = this.currentPlayer;
    this.turnPhase = 'thinking';
    this.busy = true;
    this.lastAction = {
      type: 'thinking',
      text: t('log.turn', { name: p.name }),
      playerIndex: this.currentIndex,
    };
    this.emit();
    this.schedulePaced(BOT_THINK_MS, () => this.runBotTurn());
  }

  advanceTurn() {
    this.passTurnInternal(0);
  }

  runBotTurn() {
    if (this.phase !== 'playing' || this.currentPlayer.isHuman) return;
    const p = this.currentPlayer;
    if (this.drawStack > 0) {
      const ctx = buildBotContext(this, p);
      if (shouldBotStackDraw2(this.difficulty, ctx)) {
        const stackPlayable = ctx.playable.filter((i) => p.hand[i].value === 'draw2');
        const idx =
          stackPlayable.length > 0
            ? chooseBotCardIndex(this.difficulty, { ...ctx, playable: stackPlayable })
            : -1;
        if (idx >= 0) {
          const card = p.hand[idx];
          this.applyPlay(p, card, idx, card.color);
          return;
        }
      }
      this.fulfillDrawPenalty(p);
      return;
    }

    const playable = this.playableIndices(p);
    if (playable.length === 0) {
      this.giveCards(p, 1);
      const top = this.topCard;
      const drawn = p.hand[p.hand.length - 1];
      if (canPlayCard(drawn, top, this.activeColor, 0)) {
        if (isWild(drawn)) {
          const color = chooseBotWildColor(this.difficulty, buildBotContext(this, p));
          this.applyPlay(p, drawn, p.hand.length - 1, color);
        } else {
          this.applyPlay(p, drawn, p.hand.length - 1, drawn.color);
        }
        return;
      }
      this.noteDraw(p, 1);
      this.schedulePassAfterReveal();
      return;
    }

    const ctx = buildBotContext(this, p);
    const idx = chooseBotCardIndex(this.difficulty, { ...ctx, playable });
    const card = p.hand[idx];
    if (p.hand.length === 2) p.saidUno = true;
    const color = isWild(card) ? chooseBotWildColor(this.difficulty, ctx) : card.color;
    this.applyPlay(p, card, idx, color);
  }

  /** @param {Player} p @param {number} n */
  noteDraw(p, n) {
    const idx = this.playerIndex(p);
    const text =
      n === 1 ? t('log.drewOne', { name: p.name }) : t('log.drewMany', { name: p.name, n });
    this.lastActorIndex = idx;
    this.lastAction = { type: 'draw', text, playerIndex: idx };
    this.pushLog(text, idx);
  }

  /** @param {Player} p */
  notePass(p) {
    const idx = this.playerIndex(p);
    const text = t('log.pass', { name: p.name });
    this.lastActorIndex = idx;
    this.lastAction = { type: 'pass', text, playerIndex: idx };
    this.pushLog(text, idx);
  }

  /** @param {Player} p @param {number} n */
  giveCards(p, n) {
    for (let i = 0; i < n; i++) p.hand.push(this.takeFromDrawPile());
  }
}