import { buildCardBackMarkup } from './card-art.js';
import { realisticHandMarkup } from './hand-graphics.js';
import { t } from './i18n.js?v=24';

/** @param {number} cardCount */
export function createOpponentHandZone(cardCount) {
  const holder = document.createElement('div');
  holder.className = 'hand-holder hand-holder--opponent';

  const stage = document.createElement('div');
  stage.className = 'hand-stage hand-stage--opponent';

  const photoSlot = document.createElement('div');
  photoSlot.className = 'hand-photo-slot';
  photoSlot.innerHTML = realisticHandMarkup();

  const cardsWrap = document.createElement('div');
  cardsWrap.className = 'hand-strip hand-strip--opponent';
  cardsWrap.title = t('hand.zoneTitle', { n: cardCount });

  const n = Math.max(cardCount, 0);
  for (let j = 0; j < n; j++) {
    const el = document.createElement('div');
    el.className = 'card uno-card hand-opponent-card';
    el.innerHTML = buildCardBackMarkup();
    cardsWrap.appendChild(el);
  }

  if (n === 0) {
    const empty = document.createElement('span');
    empty.className = 'hand-empty';
    empty.textContent = t('hand.empty');
    cardsWrap.appendChild(empty);
  }

  stage.appendChild(photoSlot);
  stage.appendChild(cardsWrap);
  holder.appendChild(stage);
  return holder;
}

export { mountRealisticHand } from './hand-graphics.js';