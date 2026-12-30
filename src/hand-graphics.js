const HAND_IMAGE = 'assets/hand-realistic.jpg';

/** Photorealistic hand — cards sit above the fingers. */
export function realisticHandMarkup() {
  return `<img class="hand-photo" src="${HAND_IMAGE}" width="640" height="360" alt="" decoding="async" draggable="false" />`;
}

/** @param {HTMLElement} slot */
export function mountRealisticHand(slot) {
  if (!slot) return;
  if (slot.querySelector('.hand-photo')) return;
  slot.innerHTML = realisticHandMarkup();
}