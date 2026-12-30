/** @typedef {import('./deck.js').Card} Card */

const COLOR_SYMBOL = {
  red: '△',
  blue: '□',
  green: '○',
  yellow: '◇',
};

function isNumberValue(value) {
  return /^[0-9]$/.test(value);
}

function centerContent(card) {
  if (isNumberValue(card.value)) {
    return `<span class="center-value">${card.value}</span>`;
  }
  switch (card.value) {
    case 'skip':
      return `<svg class="action-icon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="6"/><line x1="14" y1="50" x2="50" y2="14" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>`;
    case 'reverse':
      return `<svg class="action-icon action-icon-reverse" viewBox="0 0 64 64" aria-hidden="true">
        <path fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" d="M20 36c0-12 9-20 20-18c8 1 14 8 14 16"/>
        <path fill="currentColor" d="M52 28 L52 42 L42 35 Z"/>
        <path fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" d="M44 28c0 12-9 20-20 18c-8-1-14-8-14-16"/>
        <path fill="currentColor" d="M12 36 L12 22 L22 29 Z"/>
      </svg>`;
    case 'draw2':
      return `<span class="center-value center-draw">+2</span>`;
    default:
      return '';
  }
}

function cornerContent(card) {
  if (isNumberValue(card.value)) {
    return `<span class="pip-num">${card.value}</span><span class="pip-sym">${COLOR_SYMBOL[card.color] ?? ''}</span>`;
  }
  const short = { skip: '⊘', reverse: '↺', draw2: '+2' }[card.value] ?? '';
  return `<span class="pip-num pip-action">${short}</span><span class="pip-sym">${COLOR_SYMBOL[card.color] ?? ''}</span>`;
}

function wildCorner(card) {
  if (card.value === 'wild4') {
    return `<span class="pip-num pip-action">+4</span><span class="pip-sym wild-pip">★</span>`;
  }
  return `<span class="pip-num pip-action">W</span><span class="pip-sym wild-pip">★</span>`;
}

/** Face-up UNO card markup (Mattel-style layout). */
export function buildCardMarkup(card) {
  if (card.color === 'wild') {
    const label = card.value === 'wild4' ? '+4' : 'Wild';
    return `
      <div class="uno-face wild-face ${card.value === 'wild4' ? 'wild4' : 'wild-change'}">
        <div class="corner top-left">${wildCorner(card)}</div>
        <div class="wild-spectrum" aria-hidden="true">
          <span class="q red"></span><span class="q yellow"></span><span class="q green"></span><span class="q blue"></span>
        </div>
        <span class="wild-banner">${label}</span>
        <div class="corner bottom-right">${wildCorner(card)}</div>
      </div>`;
  }

  const faceColor = card.color;
  return `
    <div class="uno-face face-${faceColor}">
      <div class="black-wedge wedge-tl" aria-hidden="true"></div>
      <div class="black-wedge wedge-br" aria-hidden="true"></div>
      <div class="corner top-left">${cornerContent(card)}</div>
      <div class="center-oval">${centerContent(card)}</div>
      <div class="corner bottom-right">${cornerContent(card)}</div>
    </div>`;
}

export function buildCardBackMarkup() {
  return `
    <div class="uno-back" aria-hidden="true">
      <div class="uno-back-oval">
        <span class="uno-back-logo">UNO</span>
      </div>
      <div class="uno-back-stripe"></div>
    </div>`;
}