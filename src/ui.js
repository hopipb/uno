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
    const width = el.getBoundingClientRect().width || el.parentElement?.clientWidth || 0;
    if (width < 24) {
      setTimeout(run, 80);
      return;
    }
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

function updateTableHand(state, { tableHandEl, tableHandCardEl }) {
  if (!tableHandEl) return;
  const act = state.lastAction;
  const reveal =
    state.phase === 'playing' &&
    state.turnPhase === 'showing' &&
    act &&
    (act.type === 'draw' || act.type === 'play');

  if (!reveal) {
    tableHandEl.hidden = true;
    tableHandEl.className = 'table-hand';
    if (tableHandCardEl) tableHandCardEl.innerHTML = '';
    return;
  }

  tableHandEl.hidden = false;
  tableHandEl.className = `table-hand table-hand--${act.type}`;

  if (!tableHandCardEl) return;
  tableHandCardEl.innerHTML = '';

  if (act.type === 'play' && act.card) {
    const mini = document.createElement('div');
    mini.className = `card uno-card table-hand-mini ${act.card.color}`;
    mini.innerHTML = buildCardMarkup(act.card);
    tableHandCardEl.appendChild(mini);
  } else if (act.type === 'draw') {
    const back = document.createElement('div');
    back.className = 'card uno-card table-hand-mini';
    back.innerHTML = buildCardBackMarkup();
    tableHandCardEl.appendChild(back);
  }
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
    pyramidLevelEl,
    handHintEl,
    drawPenaltyBanner,
    drawPenaltyTitle,
    drawPenaltyHint,
    drawPileEl,
    activeColorBadge,
    activeColorSwatch,
    activeColorName,
    tableHandEl,
    tableHandCardEl,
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

  const humanOwesDrawStack =
    state.phase === 'playing' &&
    state.drawStack > 0 &&
    state.drawStackTargetIndex === 0;
  const humanMustTakeNow = humanOwesDrawStack && state.currentIndex === 0 && !state.busy;

  if (drawPenaltyBanner && drawPenaltyTitle && drawPenaltyHint) {
    if (humanOwesDrawStack) {
      drawPenaltyBanner.hidden = false;
      const n = state.drawStack;
      if (humanMustTakeNow) {
        drawPenaltyTitle.textContent =
          n === 2 ? `עליך לקחת 2 קלפים (+2)!` : `עליך לקחת ${n} קלפים (+4 או ערימה)!`;
        drawPenaltyHint.textContent = 'יש לך +2? גררי אותו על השולחן. אחרת לחצי על החפיסה (הקלף הפוך) לקחת הכל.';
      } else {
        drawPenaltyTitle.textContent =
          n === 2 ? `שמו עלייך +2 — ${n} קלפים` : `שמו עלייך +4/ערימה — ${n} קלפים`;
        drawPenaltyHint.textContent = 'כשיגיע תורך: +2 להעביר או חפיסה לקחת.';
      }
    } else {
      drawPenaltyBanner.hidden = true;
    }
  }

  if (drawPileEl) {
    drawPileEl.classList.toggle('draw-pile--penalty', humanMustTakeNow);
  }

  updateTableHand(state, { tableHandEl, tableHandCardEl });

  drawCountEl.textContent = `${state.drawCount} קלפים · ${difficultyLabelHe(state.difficulty ?? 'medium')}`;

  const wildColorPick = state.wildColorPick ?? null;
  const showWildColorChoice = Boolean(wildColorPick);

  colorPill.hidden = true;
  if (activeColorBadge && activeColorSwatch && activeColorName) {
    if (showWildColorChoice) {
      const colorHe = colorNameHe(wildColorPick);
      activeColorBadge.hidden = false;
      activeColorBadge.className = `active-color-badge ${wildColorPick} active-color-badge--wild-top is-visible`;
      activeColorSwatch.className = `active-color-swatch ${wildColorPick}`;
      activeColorName.textContent = colorHe;
      activeColorBadge.setAttribute('aria-label', `צבע שנבחר: ${colorHe}`);
    } else {
      activeColorBadge.hidden = true;
      activeColorBadge.classList.remove('is-visible');
    }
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

  topDiscardEl.classList.toggle('top-discard--wild', showWildColorChoice);

  topDiscardEl.innerHTML = '';
  if (state.topCard) {
    const topEl = renderCardEl(state.topCard, { playable: false });
    if (state.turnPhase === 'showing' && state.lastAction?.type === 'play') {
      topEl.classList.add('card-landed');
    }
    topDiscardEl.appendChild(topEl);
    if (wildColorPick) {
      const chip = document.createElement('div');
      chip.className = `wild-chosen-chip ${wildColorPick}`;
      chip.setAttribute('role', 'status');
      chip.textContent = `צבע: ${colorNameHe(wildColorPick)}`;
      topDiscardEl.appendChild(chip);
    }
  }

  const human = game.players[0];
  const isMyTurn = state.currentIndex === 0 && state.phase === 'playing' && !state.busy;
  const playable = isMyTurn ? game.playableIndices(human) : [];

  playerHandEl.classList.toggle('frozen', state.busy && state.currentIndex !== 0);
  playerHandEl.classList.toggle('hand-waiting', state.phase === 'playing' && !isMyTurn);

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
    const onInvalid = handlers.onInvalidCardPlay;
    const el = renderCardEl(card, {
      playable: can,
      dim: false,
      onClick: isMyTurn
        ? () => {
            if (can) handlers.onCardClick(index);
            else onInvalid?.();
          }
        : null,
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

/** טלפון: בלי טקסט על כל מהלך — רק הכרחי */
export function getCompactStatusText(state) {
  if (state.winner) return `${state.winner} ניצח!`;
  if (
    state.phase === 'playing' &&
    state.drawStack > 0 &&
    state.drawStackTargetIndex === 0
  ) {
    if (state.currentIndex === 0 && !state.busy) {
      return `קחי ${state.drawStack} קלפים או שימי +2`;
    }
    return `+${state.drawStack} עלייך — מחכה לתורך`;
  }
  if (state.turnPhase === 'thinking' || state.turnPhase === 'showing') return '';
  const cur = state.players[state.currentIndex];
  const name = cur?.name ?? '';
  if (state.currentIndex === 0 && state.humanMustDraw) return 'שחקי את הקלף או שלפי שוב';
  const human = state.players[0];
  if (state.currentIndex === 0 && human?.hand?.length === 2 && state.phase === 'playing') return 'UNO!';
  return state.currentIndex === 0 ? 'התור שלך' : `תור: ${name}`;
}

export function getDefaultStatusText(state) {
  if (state.winner) return `${state.winner} ניצח!`;
  const cur = state.players[state.currentIndex];
  const name = cur?.name ?? '';
  if (state.turnPhase === 'thinking') {
    return name ? `${name} חושב…` : 'המחשב משחק…';
  }
  if (state.turnPhase === 'showing') {
    return 'רגע…';
  }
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