import { buildCardMarkup, buildCardBackMarkup } from './card-art.js?v=24';

/** @type {string} */
let lastFlySig = '';

const FLY_MS = 480;

/**
 * @param {DOMRect} rect
 * @param {number} w
 * @param {number} h
 */
function centerPoint(rect, w, h) {
  return {
    x: rect.left + rect.width / 2 - w / 2,
    y: rect.top + rect.height / 2 - h / 2,
  };
}

/**
 * @param {object} state
 * @param {{ opponentsEl: HTMLElement, playerHandEl: HTMLElement }} els
 */
function getActorRect(state, { opponentsEl, playerHandEl }) {
  const idx = state.lastAction?.playerIndex ?? 0;
  if (idx === 0) return playerHandEl.getBoundingClientRect();
  const opps = opponentsEl.querySelectorAll('.opponent');
  const botIndex = Math.max(0, idx - 1);
  const opp = opps[botIndex] || opps[0];
  return (opp ?? opponentsEl).getBoundingClientRect();
}

/**
 * @param {HTMLElement} shell
 * @param {{ x: number, y: number }} from
 * @param {{ x: number, y: number }} to
 * @param {() => void} [onDone]
 */
function runFly(shell, from, to, onDone) {
  const cardW = 56;
  const cardH = 84;
  shell.style.width = `${cardW}px`;
  shell.style.height = `${cardH}px`;
  shell.style.left = `${from.x}px`;
  shell.style.top = `${from.y}px`;

  const dx = to.x - from.x;
  const dy = to.y - from.y;

  const anim = shell.animate(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(1)`, opacity: 1 },
    ],
    { duration: FLY_MS, easing: 'cubic-bezier(0.22, 0.85, 0.32, 1)', fill: 'forwards' },
  );

  anim.onfinish = () => {
    shell.remove();
    onDone?.();
  };
  anim.oncancel = () => {
    shell.remove();
    onDone?.();
  };
}

/**
 * @param {ReturnType<import('./game.js').UnoGame['getSnapshot']>} state
 * @param {{
 *   cardFlyLayer: HTMLElement,
 *   drawPileEl: HTMLElement,
 *   topDiscardEl: HTMLElement,
 *   opponentsEl: HTMLElement,
 *   playerHandEl: HTMLElement,
 * }} els
 */
export function maybeAnimateCardFly(state, els) {
  const { cardFlyLayer, drawPileEl, topDiscardEl, opponentsEl, playerHandEl } = els;
  if (!cardFlyLayer) return;

  if (state.turnPhase !== 'showing') {
    lastFlySig = '';
    return;
  }

  const act = state.lastAction;
  if (!act || (act.type !== 'play' && act.type !== 'draw')) return;

  const sig = `${act.type}:${act.playerIndex}:${act.text}`;
  if (sig === lastFlySig) return;
  lastFlySig = sig;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const drawRect = (drawPileEl?.querySelector('.uno-deck') ?? drawPileEl).getBoundingClientRect();
  const discardRect = topDiscardEl.getBoundingClientRect();
  const actorRect = getActorRect(state, { opponentsEl, playerHandEl });

  const cardW = 56;
  const cardH = 84;

  let fromPt;
  let toPt;
  if (act.type === 'draw') {
    fromPt = centerPoint(drawRect, cardW, cardH);
    toPt = centerPoint(actorRect, cardW, cardH);
  } else {
    fromPt = centerPoint(actorRect, cardW, cardH);
    toPt = centerPoint(discardRect, cardW, cardH);
    topDiscardEl.style.visibility = 'hidden';
  }

  const shell = document.createElement('div');
  shell.className = 'card-fly-shell';
  const card = document.createElement('div');
  card.className = `card uno-card card-fly-card${act.card ? ` ${act.card.color}` : ''}`;
  if (act.type === 'play' && act.card) {
    card.innerHTML = buildCardMarkup(act.card);
  } else {
    card.innerHTML = buildCardBackMarkup();
  }
  shell.appendChild(card);
  cardFlyLayer.appendChild(shell);

  requestAnimationFrame(() => {
    runFly(shell, fromPt, toPt, () => {
      if (act.type === 'play') topDiscardEl.style.visibility = '';
    });
  });
}