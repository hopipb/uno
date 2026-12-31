import { cardLabel, colorNameHe } from './rules.js';
import { buildCardMarkup, buildCardBackMarkup } from './card-art.js';
import { createOpponentHandZone } from './ui-hand.js';
import { sortedHandIndices } from './sort-hand.js';
import { difficultyLabelHe } from './bot-ai.js';

/** @typedef {import('./deck.js').Card} Card */

/** @param {HTMLElement} el */
function syncMobilePlayerHandSizes(el, { narrowHand, n, useTwoRows }) {
  el.style.removeProperty('--card-w');
  el.style.removeProperty('--card-h');
  if (!narrowHand || n === 0) return;

  const run = () => {
    const gap = 6;
    const width = el.getBoundingClientRect().width || el.parentElement?.clientWidth || 320;
    if (useTwoRows) {
      const perRow = Math.ceil(n / 2);
      const w = Math.max(40, Math.min(62, Math.floor((width - (perRow - 1) * gap - 4) / perRow)));
      el.style.setProperty('--card-w', `${w}px`);
      el.style.setProperty('--card-h', `${Math.round(w * 1.5)}px`);
    } else if (n <= 4) {
      el.style.setProperty('--card-w', '58px');
      el.style.setProperty('--card-h', '87px');
    } else {
      const w = Math.max(42, Math.min(60, Math.floor((width - (n - 1) * gap - 4) / n)));
      el.style.setProperty('--card-w', `${w}px`);
      el.style.setProperty('--card-h', `${Math.round(w * 1.5)}px`);
    }
  };

  requestAnimationFrame(() => {
    run();
    requestAnimationFrame(run);
  });
}

/** @param {Card} card */
export function renderCardEl(card, { playable = false, dim = false, onClick = null } = {}) {
  const el = document.createElement('div');
  el.className = `card uno-card ${card.color}${playable ? ' playable' : ''}${dim ? ' dim' : ''}`;
  el.dataset.cardId = card.id;
  el.setAttribute('aria-label', `${cardLabel(card)} ${colorNameHe(card.color)}`);
  el.innerHTML = buildCardMarkup(card);
  if (onClick) {
    el.role = 'button';
    el.tabIndex = 0;
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick();
      }
    });
  }
  return el;
}

/** @param {ReturnType<import('./game.js').UnoGame['getSnapshot']>} state @param {import('./game.js').UnoGame} game */
export function renderUI(state, game, handlers) {
  const {
    statusMessage,
    opponentsEl,
    playerHandEl,
    topDiscardEl,
    drawBtn,
    drawCountEl,
    unoBtn,
    colorPill,
    gameSection,
    setupSection,
    actionBanner,
    actionBannerText,
    actionBannerCard,
    actionLogEl,
    pyramidLevelEl,
    handHintEl,
  } = handlers.elements;

  if (state.phase === 'idle') {
    gameSection.classList.add('hidden');
    setupSection.classList.remove('hidden');
    document.body.classList.remove('player-hand-rows');
    return;
  }

  setupSection.classList.add('hidden');
  gameSection.classList.remove('hidden');

  statusMessage.textContent = handlers.getStatusText(state);

  if (state.lastAction?.text) {
    actionBanner.hidden = false;
    actionBanner.classList.toggle('thinking', state.turnPhase === 'thinking');
    actionBanner.classList.toggle('showing', state.turnPhase === 'showing');
    actionBannerText.textContent = state.lastAction.text;
    actionBannerCard.innerHTML = '';
    if (state.lastAction.card) {
      const mini = renderCardEl(state.lastAction.card, { playable: false });
      mini.classList.add('banner-mini-card');
      actionBannerCard.appendChild(mini);
    }
  } else {
    actionBanner.hidden = true;
  }

  actionLogEl.innerHTML = '';
  for (const entry of state.actionLog ?? []) {
    const li = document.createElement('li');
    li.textContent = entry.text;
    if (entry.playerIndex === 0) li.classList.add('log-human');
    if (entry.playerIndex > 0) li.classList.add('log-bot');
    actionLogEl.appendChild(li);
  }
  drawCountEl.textContent = `${state.drawCount} קלפים · ${difficultyLabelHe(state.difficulty ?? 'medium')}`;

  if (state.activeColor && state.activeColor !== 'wild') {
    colorPill.hidden = false;
    colorPill.className = `color-pill ${state.activeColor}`;
    colorPill.textContent = `צבע פעיל: ${colorNameHe(state.activeColor)}`;
  } else {
    colorPill.hidden = true;
  }

  opponentsEl.innerHTML = '';
  state.players.forEach((p, i) => {
    if (p.isHuman) return;
    const div = document.createElement('div');
    let oppClass = 'opponent';
    if (i === state.currentIndex && state.turnPhase !== 'showing') oppClass += ' active';
    if (i === state.lastActorIndex && state.turnPhase === 'showing') oppClass += ' just-acted';
    if (i === state.currentIndex && state.turnPhase === 'thinking') oppClass += ' thinking';
    div.className = oppClass;
    const count = typeof p.hand === 'number' ? p.hand : p.hand.length;
    const lvl = p.pyramidLevel ?? 8;
    div.innerHTML = `<div class="opponent-name">${p.name}</div><div class="opponent-stage">שלב ${lvl} · ${count}/${lvl} קלפים</div>`;
    div.appendChild(createOpponentHandZone(count));
    opponentsEl.appendChild(div);
  });

  topDiscardEl.innerHTML = '';
  if (state.topCard) {
    const topEl = renderCardEl(state.topCard, { playable: false });
    if (state.turnPhase === 'showing' && state.lastAction?.type === 'play') {
      topEl.classList.add('card-landed');
    }
    topDiscardEl.appendChild(topEl);
  }

  playerHandEl.classList.toggle('frozen', state.busy && state.currentIndex !== 0);

  const human = game.players[0];
  const isMyTurn = state.currentIndex === 0 && state.phase === 'playing' && !state.busy;
  const playable = isMyTurn ? game.playableIndices(human) : [];

  playerHandEl.innerHTML = '';
  const n = human.hand.length;
  const narrowHand =
    typeof document !== 'undefined' &&
    (document.documentElement.classList.contains('compact-ui') ||
      window.matchMedia('(max-width: 768px)').matches);
  playerHandEl.classList.remove('hand-compact', 'hand-dense', 'hand-ultra', 'hand-rows');
  playerHandEl.style.removeProperty('--hand-per-row');
  playerHandEl.style.removeProperty('--card-w');
  playerHandEl.style.removeProperty('--card-h');

  const useTwoRows = narrowHand && n >= 5;
  if (useTwoRows) {
    playerHandEl.classList.add('hand-rows');
    playerHandEl.style.setProperty('--hand-per-row', String(Math.ceil(n / 2)));
    document.body.classList.add('player-hand-rows');
  } else {
    document.body.classList.remove('player-hand-rows');
  }

  if (!useTwoRows) {
    if (n > (narrowHand ? 5 : 6)) playerHandEl.classList.add('hand-compact');
    if (n > (narrowHand ? 9 : 10)) playerHandEl.classList.add('hand-dense');
    if (narrowHand && n > 12) playerHandEl.classList.add('hand-ultra');
  } else if (n > 10) {
    playerHandEl.classList.add('hand-compact');
  }

  for (const index of sortedHandIndices(human.hand)) {
    const card = human.hand[index];
    const can = playable.includes(index);
    const el = renderCardEl(card, {
      playable: can,
      dim: isMyTurn && !can && !state.humanMustDraw,
      onClick: can ? () => handlers.onCardClick(index) : null,
    });
    playerHandEl.appendChild(el);
  }

  syncMobilePlayerHandSizes(playerHandEl, { narrowHand, n, useTwoRows });

  const humanHand = human.hand;
  const humanLvl = state.players[0]?.pyramidLevel ?? human.pyramidLevel ?? 8;
  if (pyramidLevelEl) {
    pyramidLevelEl.textContent = `שלב ${humanLvl} (${humanHand.length}/${humanLvl} קלפים)`;
  }
  if (handHintEl) {
    handHintEl.textContent = useTwoRows
      ? 'הקלפים בשתי שורות מעל היד'
      : 'גלול לראות את כל הקלפים — הם מונחים מעל היד';
  }
  unoBtn.classList.toggle('hidden', humanHand.length !== 2 || !isMyTurn);

  const mustDrawStack = isMyTurn && state.drawStack > 0;
  const mustPlayDrawn = isMyTurn && state.humanMustDraw;
  const canDraw = isMyTurn && (mustDrawStack || mustPlayDrawn || (!state.drawnThisTurn && playable.length === 0));

  drawBtn.disabled = state.busy || (!canDraw && !mustDrawStack && !mustPlayDrawn);
}

export function getDefaultStatusText(state) {
  if (state.winner) return `${state.winner} ניצח!`;
  if (state.turnPhase === 'thinking') {
    return state.lastAction?.text ?? 'המחשב משחק…';
  }
  if (state.turnPhase === 'showing' && state.lastAction?.text) {
    return state.lastAction.text;
  }
  const cur = state.players[state.currentIndex];
  const name = cur?.name ?? '';
  if (state.busy && state.currentIndex === 0) return 'רגע…';
  if (state.drawStack > 0 && state.currentIndex === 0) {
    return `חובת +${state.drawStack} עליך — שימי +2 להעביר הלאה, או שלפי מהחפיסה לקחת`;
  }
  if (state.drawStack > 0) {
    return `${name} חייב לקחת ${state.drawStack} קלפים בגלל +2/+4`;
  }
  if (state.currentIndex === 0 && state.humanMustDraw) return 'שלפת קלף — השמט אותו או לחץ שוב על החפיסה לסיים תור';
  const human = state.players[0];
  if (state.currentIndex === 0 && human?.hand?.length === 2 && state.phase === 'playing') {
    return 'נשארו 2 קלפים — לחץ UNO! לפני שמים קלף';
  }
  return `תור: ${name}`;
}