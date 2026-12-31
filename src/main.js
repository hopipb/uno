import { UnoGame } from './game.js?v=21';
import { renderUI, getDefaultStatusText, getCompactStatusText } from './ui.js?v=21';
import { buildCardBackMarkup } from './card-art.js?v=21';
import { mountRealisticHand } from './ui-hand.js?v=21';

const game = new UnoGame();

const setupSection = document.getElementById('setup');
const gameSection = document.getElementById('game');
const opponentCount = document.getElementById('opponent-count');
const difficultySelect = document.getElementById('difficulty');
const btnStart = document.getElementById('btn-start');
const statusMessage = document.getElementById('status-message');
const opponentsEl = document.getElementById('opponents');
const playerHandEl = document.getElementById('player-hand');
const topDiscardEl = document.getElementById('top-discard');
const drawBtn = document.getElementById('btn-draw');
const drawCountEl = document.getElementById('draw-count');
const unoBtn = document.getElementById('btn-uno');
const colorPill = document.getElementById('current-color');
const pyramidLevelEl = document.getElementById('pyramid-level');
const handHintEl = document.getElementById('hand-hint');
const drawPenaltyBanner = document.getElementById('draw-penalty-banner');
const drawPenaltyTitle = document.getElementById('draw-penalty-title');
const drawPenaltyHint = document.getElementById('draw-penalty-hint');
const drawPileEl = document.getElementById('draw-pile');
const activeColorBadge = document.getElementById('active-color-badge');
const activeColorSwatch = document.getElementById('active-color-swatch');
const activeColorName = document.getElementById('active-color-name');
const tableHandEl = document.getElementById('table-hand');
const tableHandCardEl = document.getElementById('table-hand-card');
const wildDialog = document.getElementById('wild-dialog');
const endDialog = document.getElementById('end-dialog');
const endMessage = document.getElementById('end-message');

let pendingWildIndex = null;

drawBtn.innerHTML = buildCardBackMarkup();
mountRealisticHand(document.getElementById('player-hand-photo'));
mountRealisticHand(document.getElementById('table-hand-photo'));

function isNarrowViewport() {
  return window.matchMedia('(max-width: 768px)').matches;
}

function updateCompactUi() {
  document.documentElement.classList.toggle('compact-ui', isNarrowViewport());
}

updateCompactUi();
window.matchMedia('(max-width: 768px)').addEventListener('change', () => {
  updateCompactUi();
  refresh();
});
let resizeRefreshTimer;
window.addEventListener('resize', () => {
  if (!document.body.classList.contains('game-in-progress')) return;
  clearTimeout(resizeRefreshTimer);
  resizeRefreshTimer = setTimeout(refresh, 200);
});

function triggerScreenShake() {
  const root = document.getElementById('app');
  if (!root) return;
  root.classList.remove('screen-shake');
  void root.offsetWidth;
  root.classList.add('screen-shake');
  root.addEventListener('animationend', () => root.classList.remove('screen-shake'), { once: true });
}

const elements = {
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
};

function refresh() {
  const state = game.getSnapshot();
  document.body.classList.toggle('game-in-progress', state.phase !== 'idle');
  renderUI(state, game, {
    elements,
    getStatusText: (state) =>
      document.documentElement.classList.contains('compact-ui')
        ? getCompactStatusText(state)
        : getDefaultStatusText(state),
    onCardClick: onCardClick,
    onInvalidCardPlay: () => {
      triggerScreenShake();
      statusMessage.textContent = 'קלף לא חוקי — צבע או מספר לא מתאימים';
    },
  });
  if (state.phase === 'ended' && state.winner) {
    endMessage.textContent = `מזל טוב! ${state.winner} סיים את הפירמידה (שלב 1) וניצח!`;
    if (!endDialog.open) endDialog.showModal();
  }
}

async function onCardClick(handIndex) {
  const result = game.humanPlay(handIndex);
  if (result.needWildColor) {
    pendingWildIndex = handIndex;
    wildDialog.showModal();
    return;
  }
  if (!result.ok && result.reason) {
    statusMessage.textContent = result.reason;
    triggerScreenShake();
  }
  refresh();
}

wildDialog.addEventListener('close', () => {
  const color = wildDialog.returnValue;
  if (pendingWildIndex !== null && color) {
    game.humanPlayWild(pendingWildIndex, color);
    pendingWildIndex = null;
    refresh();
  }
});

btnStart.addEventListener('click', () => {
  endDialog.close();
  const n = Number(opponentCount.value) || 2;
  const diff = difficultySelect?.value ?? 'medium';
  game.start(Math.min(3, Math.max(1, n)), diff);
  refresh();
});

drawBtn.addEventListener('click', () => {
  const result = game.humanDraw();
  if (!result.ok && result.reason) statusMessage.textContent = result.reason;
  refresh();
});

unoBtn.addEventListener('click', () => {
  game.humanSayUno();
  refresh();
});

endDialog.addEventListener('close', () => {
  setupSection.classList.remove('hidden');
  gameSection.classList.add('hidden');
  document.body.classList.remove('game-in-progress');
});

game.subscribe(() => refresh());