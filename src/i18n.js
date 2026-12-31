/** @typedef {'he'|'en'} Lang */

const STORAGE_KEY = 'uno-lang-v1';

/** @type {Record<Lang, Record<string, string>>} */
const STRINGS = {
  he: {
    'meta.title': 'UNO — משחק קלפים',
    'header.subtitle': 'פירמידה — מתחילים ב־8 קלפים, יורדים עד 1',
    'setup.title': 'התחלת משחק',
    'setup.language': 'שפה',
    'setup.opponents': 'יריבי מחשב',
    'setup.difficulty': 'רמת קושי',
    'setup.hint':
      'מי שמרוקן את היד לוקח שלב חדש: 7, 6, 5… עד קלף אחד. מי שמסיים את שלב 1 — מנצח.',
    'setup.start': 'משחק חדש',
    'lang.he': 'עברית',
    'lang.en': 'English',
    'difficulty.easy': 'קל — בחירה אקראית',
    'difficulty.medium': 'בינוני — מעדיף קלפי פעולה',
    'difficulty.hard': 'קשה — אסטרטגיה חכמה',
    'difficulty.short.easy': 'קל',
    'difficulty.short.medium': 'בינוני',
    'difficulty.short.hard': 'קשה',
    'draw.btnTitle': 'שלוף קלף',
    'activeColor.label': 'צבע שנבחר',
    'activeColor.aria': 'צבע שנבחר: {{color}}',
    'activeColor.chip': 'צבע: {{color}}',
    'player.yourHand': 'היד שלך',
    'hand.hint': 'גלול לראות את כל הקלפים — הם מונחים מעל היד',
    'hand.hintTwoRows': 'הקלפים בשתי שורות מעל היד',
    'wild.prompt': 'בחר צבע לקלף הפראי:',
    'color.red': 'אדום',
    'color.yellow': 'צהוב',
    'color.green': 'ירוק',
    'color.blue': 'כחול',
    'color.wild': 'פראי',
    'end.close': 'סגור',
    'end.win': 'מזל טוב! {{name}} סיים את הפירמידה (שלב 1) וניצח!',
    'player.you': 'אתה',
    'player.bot': 'מחשב {{n}}',
    'pile.cards': '{{n}} קלפים',
    'pile.deckCount': '{{n}} קלפים · {{diff}}',
    'opponent.stage': 'שלב {{lvl}} · {{count}}/{{lvl}} קלפים',
    'pyramid.badge': 'שלב {{lvl}} ({{have}}/{{lvl}} קלפים)',
    'hand.empty': 'אין קלפים',
    'hand.zoneTitle': '{{n}} קלפים ביד',
    'status.winner': '{{name}} ניצח!',
    'status.drawStackYou': 'קחי {{n}} קלפים או שימי +2',
    'status.drawStackWait': '+{{n}} עלייך — מחכה לתורך',
    'status.playOrDraw': 'שחקי את הקלף או שלפי שוב',
    'status.yourTurn': 'התור שלך',
    'status.turn': 'תור: {{name}}',
    'status.thinking': '{{name}} חושב…',
    'status.computer': 'המחשב משחק…',
    'status.wait': 'רגע…',
    'status.drawStackLong':
      'חובת +{{n}} עליך — שימי +2 להעביר הלאה, או שלפי מהחפיסה לקחת',
    'status.mustTake': '{{name}} חייב לקחת {{n}} קלפים בגלל +2/+4',
    'status.drewMustPlay':
      'שלפת קלף — השמט אותו או לחץ שוב על החפיסה לסיים תור',
    'status.unoReminder': 'נשארו 2 קלפים — לחץ UNO! לפני שמים קלף',
    'penalty.take2': 'עליך לקחת 2 קלפים (+2)!',
    'penalty.takeN': 'עליך לקחת {{n}} קלפים (+4 או ערימה)!',
    'penalty.hintYou':
      'יש לך +2? גררי אותו על השולחן. אחרת לחצי על החפיסה (הקלף הפוך) לקחת הכל.',
    'penalty.onYou2': 'שמו עלייך +2 — {{n}} קלפים',
    'penalty.onYouN': 'שמו עלייך +4/ערימה — {{n}} קלפים',
    'penalty.hintWait': 'כשיגיע תורך: +2 להעביר או חפיסה לקחת.',
    'err.busy': 'רגע — צפייה במהלך הקודם',
    'err.notYourTurn': 'לא תורך',
    'err.unoFirst': 'לפני הקלף האחרון לחצי UNO!',
    'err.illegalCard': 'קלף לא חוקי',
    'err.illegalCardShake': 'קלף לא חוקי — צבע או מספר לא מתאימים',
    'err.alreadyDrew': 'כבר שלפת החלף',
    'err.mustPlayInHand': 'יש לך קלף להשמות',
    'card.skip': 'דלג',
    'card.reverse': 'הפוך',
    'card.wild': 'פראי',
    'effect.skip': 'התור הבא מדולג',
    'effect.reverse': 'כיוון המשחק התהפך',
    'effect.reverse2p': 'שוב תורך (דלג על היריב)',
    'effect.draw2': 'השחקן הבא לוקח 2 (אפשר לערום +2)',
    'effect.wild4': 'השחקן הבא בתור לוקח 4 — לא מי שהניח',
    'effect.drawStack': 'ערימת שליפה',
    'log.opening': 'קלף פתיחה: {{card}}',
    'log.difficulty': 'רמת קושי: {{level}}',
    'log.played': '{{name}} הניח {{card}}',
    'log.uno': 'אתה קראת UNO!',
    'log.pyramid':
      '{{name}} סיים שלב {{completed}} — מקבל {{deal}} קלפים (פירמידה)',
    'log.win': '{{name}} סיים שלב 1 — ניצחון בפירמידה!',
    'log.penalty2': '{{name}} לוקח 2 קלפים בגלל קלף +2',
    'log.penalty4': '{{name}} לוקח 4 קלפים (קלף +4 של השחקן הקודם)',
    'log.penaltyN': '{{name}} לוקח {{n}} קלפים בגלל +2/+4',
    'log.received': '{{name}} קיבל {{n}} קלפים ליד',
    'log.turn': 'תור {{name}}…',
    'log.drewOne': '{{name}} שלף קלף אחד מהחפיסה',
    'log.drewMany': '{{name}} שלף {{n}} קלפים מהחפיסה',
    'log.pass': '{{name}} סיים תור בלי להשמית',
  },
  en: {
    'meta.title': 'UNO — Card Game',
    'header.subtitle': 'Pyramid — start with 8 cards, down to 1',
    'setup.title': 'New game',
    'setup.language': 'Language',
    'setup.opponents': 'Computer opponents',
    'setup.difficulty': 'Difficulty',
    'setup.hint':
      'Clear your hand to advance a pyramid step: 7, 6, 5… down to one card. Finish step 1 to win.',
    'setup.start': 'Start game',
    'lang.he': 'עברית',
    'lang.en': 'English',
    'difficulty.easy': 'Easy — random picks',
    'difficulty.medium': 'Medium — prefers action cards',
    'difficulty.hard': 'Hard — smarter strategy',
    'difficulty.short.easy': 'Easy',
    'difficulty.short.medium': 'Medium',
    'difficulty.short.hard': 'Hard',
    'draw.btnTitle': 'Draw a card',
    'activeColor.label': 'Chosen color',
    'activeColor.aria': 'Chosen color: {{color}}',
    'activeColor.chip': 'Color: {{color}}',
    'player.yourHand': 'Your hand',
    'hand.hint': 'Scroll to see all cards — they sit above your hand',
    'hand.hintTwoRows': 'Cards in two rows above your hand',
    'wild.prompt': 'Choose a color for the wild card:',
    'color.red': 'Red',
    'color.yellow': 'Yellow',
    'color.green': 'Green',
    'color.blue': 'Blue',
    'color.wild': 'Wild',
    'end.close': 'Close',
    'end.win': 'Congrats! {{name}} finished pyramid step 1 and wins!',
    'player.you': 'You',
    'player.bot': 'Bot {{n}}',
    'pile.cards': '{{n}} cards',
    'pile.deckCount': '{{n}} cards · {{diff}}',
    'opponent.stage': 'Step {{lvl}} · {{count}}/{{lvl}} cards',
    'pyramid.badge': 'Step {{lvl}} ({{have}}/{{lvl}} cards)',
    'hand.empty': 'No cards',
    'hand.zoneTitle': '{{n}} cards in hand',
    'status.winner': '{{name}} wins!',
    'status.drawStackYou': 'Draw {{n}} cards or play +2',
    'status.drawStackWait': '+{{n}} on you — waiting for your turn',
    'status.playOrDraw': 'Play the card or draw again',
    'status.yourTurn': 'Your turn',
    'status.turn': 'Turn: {{name}}',
    'status.thinking': '{{name}} is thinking…',
    'status.computer': 'Computer is playing…',
    'status.wait': 'One moment…',
    'status.drawStackLong':
      'You owe +{{n}} — play +2 to pass, or draw from the deck to take them',
    'status.mustTake': '{{name}} must take {{n}} cards (+2/+4)',
    'status.drewMustPlay': 'You drew — play it or tap the deck again to pass',
    'status.unoReminder': 'Two cards left — press UNO! before playing',
    'penalty.take2': 'You must draw 2 cards (+2)!',
    'penalty.takeN': 'You must draw {{n}} cards (+4 or stack)!',
    'penalty.hintYou':
      'Have +2? Play it. Otherwise tap the deck (face-down card) to take all.',
    'penalty.onYou2': '+2 on you — {{n}} cards',
    'penalty.onYouN': '+4/stack on you — {{n}} cards',
    'penalty.hintWait': 'When it’s your turn: play +2 or draw the stack.',
    'err.busy': 'Wait — previous move is still showing',
    'err.notYourTurn': 'Not your turn',
    'err.unoFirst': 'Press UNO! before your last card',
    'err.illegalCard': 'Illegal card',
    'err.illegalCardShake': 'Illegal card — color or number does not match',
    'err.alreadyDrew': 'You already drew this turn',
    'err.mustPlayInHand': 'You have a card you can play',
    'card.skip': 'Skip',
    'card.reverse': 'Reverse',
    'card.wild': 'Wild',
    'effect.skip': 'Next player is skipped',
    'effect.reverse': 'Direction reversed',
    'effect.reverse2p': 'Your turn again (skip opponent)',
    'effect.draw2': 'Next player draws 2 (can stack +2)',
    'effect.wild4': 'Next player in order draws 4',
    'effect.drawStack': 'Draw stack',
    'log.opening': 'Opening card: {{card}}',
    'log.difficulty': 'Difficulty: {{level}}',
    'log.played': '{{name}} played {{card}}',
    'log.uno': 'You called UNO!',
    'log.pyramid': '{{name}} finished step {{completed}} — deals {{deal}} cards (pyramid)',
    'log.win': '{{name}} finished step 1 — pyramid win!',
    'log.penalty2': '{{name}} draws 2 (+2 card)',
    'log.penalty4': '{{name}} draws 4 (+4 from previous player)',
    'log.penaltyN': '{{name}} draws {{n}} (+2/+4 stack)',
    'log.received': '{{name}} took {{n}} cards',
    'log.turn': "{{name}}'s turn…",
    'log.drewOne': '{{name}} drew one card',
    'log.drewMany': '{{name}} drew {{n}} cards',
    'log.pass': '{{name}} ended turn without playing',
  },
};

/** @type {Lang} */
let lang = 'he';

/** @type {Set<(l: Lang) => void>} */
const listeners = new Set();

/**
 * @param {Record<string, string | number>} [vars]
 */
export function t(key, vars = {}) {
  const template = STRINGS[lang][key] ?? STRINGS.he[key] ?? key;
  return template.replace(/\{\{(\w+)\}\}/g, (_, name) => {
    const v = vars[name];
    return v === undefined || v === null ? '' : String(v);
  });
}

/** @returns {Lang} */
export function getLang() {
  return lang;
}

/** @param {Lang} next */
export function setLang(next) {
  if (next !== 'he' && next !== 'en') return;
  if (next === lang) return;
  lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
  applyDocumentLanguage();
  applyStaticPageI18n();
  for (const fn of listeners) fn(lang);
}

/** @param {(l: Lang) => void} fn */
export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function loadStoredLang() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'he') lang = stored;
  } catch {
    /* ignore */
  }
  applyDocumentLanguage();
}

export function applyDocumentLanguage() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = t('meta.title');
}

export function applyStaticPageI18n() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });

  const diff = document.getElementById('difficulty');
  if (diff) {
    diff.querySelectorAll('option').forEach((opt) => {
      const v = opt.value;
      if (v === 'easy' || v === 'medium' || v === 'hard') {
        opt.textContent = t(`difficulty.${v}`);
      }
    });
  }

  const drawBtn = document.getElementById('btn-draw');
  if (drawBtn) drawBtn.title = t('draw.btnTitle');
}

/** @param {string} d */
export function difficultyLabel(d) {
  return t(`difficulty.short.${d === 'easy' || d === 'hard' ? d : 'medium'}`);
}

/** @param {number} botId */
export function botPlayerName(botId) {
  return t('player.bot', { n: botId });
}

export function humanPlayerName() {
  return t('player.you');
}