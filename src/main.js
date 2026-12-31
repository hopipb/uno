import { UnoGame } from './game.js';
import { renderUI, getDefaultStatusText } from './ui.js';
import { buildCardBackMarkup } from './card-art.js';
import { mountRealisticHand } from './ui-hand.js';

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
const actionBanner = document.getElementById('action-banner');
const actionBannerText = document.getElementById('action-banner-text');
const actionBannerCard = document.getElementById('action-banner-card');
const actionLogEl = document.getElementById('action-log');
const pyramidLevelEl = document.getElementById('pyramid-level');
const handHintEl = document.getElementById('hand-hint');
const wildDialog = document.getElementById('wild-dialog');
const endDialog = document.getElementById('end-dialog');
const endMessage = document.getElementById('end-message');

let pendingWildIndex = null;

drawBtn.innerHTML = buildCardBackMarkup();
mountRealisticHand(document.getElementById('player-hand-photo'));

function updateCompactUi() {
  const mq = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)');
  document.documentElement.classList.toggle('compact-ui', mq.matches);
}

updateCompactUi();
const compactMq = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)');
compactMq.addEventListener('change', () => {
  updateCompactUi();
  refresh();
});
window.addEventListener('resize', () => {
  if (document.body.classList.contains('game-in-progress')) refresh();
});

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
  actionBanner,
  actionBannerText,
  actionBannerCard,
  actionLogEl,
  pyramidLevelEl,
  handHintEl,
};

function refresh() {
  const state = game.getSnapshot();
  document.body.classList.toggle('game-in-progress', state.phase !== 'idle');
  renderUI(state, game, {
    elements,
    getStatusText: getDefaultStatusText,
    onCardClick: onCardClick,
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
  const logPanel = document.getElementById('action-log-panel');
  if (document.documentElement.classList.contains('compact-ui')) {
    logPanel?.removeAttribute('open');
  } else {
    logPanel?.setAttribute('open', '');
  }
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