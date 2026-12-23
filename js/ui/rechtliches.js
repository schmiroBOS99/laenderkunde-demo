// Rechtliches: Datenschutz, Impressum, Haftung, Quellen & Lizenzen – als Dialog in der App
// und als eigene Seite rechtliches.html (öffentliche URL für den Play Store).
import { sprache, t } from '../i18n/index.js';
import { el } from './dom.js';
import { oeffne } from './info.js';
import { TEXTE, QUELLEN, SOFTWARE, anschrift } from '../rechtliches/texte.js';
import { ANBIETER } from '../rechtliches/impressum.js';

export const TEILE = ['datenschutz', 'impressum', 'haftung', 'quellen'];
const L = sprache === 'en' ? 'en' : 'de';
export const titel = teil => TEXTE[L][teil][0];

// "Text mit [Link](url) und **fett**" → Knoten
function inline(text) {
  const teile = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let pos = 0, m;
  while ((m = re.exec(text))) {
    teile.push(text.slice(pos, m.index));
    teile.push(m[1] ? el('a', { href: m[2], ...(/^https?:/.test(m[2]) ? { target: '_blank', rel: 'noopener' } : {}) }, m[1])
      : el('strong', {}, m[3]));
    pos = re.lastIndex;
  }
  teile.push(text.slice(pos));
  return teile.filter(x => x !== '');
}

const link = (url, text) => el('a', { href: url, target: '_blank', rel: 'noopener' }, text);

function baustein(b) {
  if (typeof b === 'string') return el('p', {}, ...inline(b));
  if (b.h) return el('h3', {}, b.h);
  if (b.ul) return el('ul', {}, ...b.ul.map(x => el('li', {}, ...inline(x))));
  if (b.anbieter) return el('p', { class: 'anbieter' },
    ...anschrift(L).flatMap((z, i) => i ? [el('br'), z] : [z]), el('br'),
    L === 'en' ? 'Email: ' : 'E-Mail: ', link(`mailto:${ANBIETER.email}`, ANBIETER.email));
  if (b.quellen) return el('ul', { class: 'quellen' }, ...QUELLEN.map(([name, de, en, lizDe, lizEn, url]) =>
    el('li', {}, el('strong', {}, link(url, Array.isArray(name) ? name[L === 'en' ? 1 : 0] : name)), el('br'), L === 'en' ? en : de, el('br'),
      el('small', {}, L === 'en' ? lizEn : lizDe))));
  if (b.software) return el('ul', { class: 'quellen' }, ...SOFTWARE.map(([name, de, en, lizenz, copyright, url]) =>
    el('li', {}, el('strong', {}, link(url, name)), ` – ${L === 'en' ? en : de}`, el('br'),
      el('small', {}, `${lizenz}. ${copyright}`))));
  return '';
}

// Inhalt eines Teils (ohne Titel)
export const inhalt = teil => TEXTE[L][teil][1].map(baustein);

// Zwei Dialoge: Datenschutz & Impressum | Quellen & Haftung; `start` springt zum gewünschten Teil.
const GRUPPEN = [['Datenschutz & Impressum', ['datenschutz', 'impressum']], ['Quellen & Haftung', ['quellen', 'haftung']]];

export function zeigeRechtliches(start = 'datenschutz') {
  const [name, teile] = GRUPPEN.find(([, g]) => g.includes(start));
  const abschnitte = teile.map(teil => el('section', { class: 'recht-teil', id: `recht-${teil}` },
    el('h2', {}, titel(teil)), ...inhalt(teil)));
  const nav = el('nav', { class: 'recht-nav' }, ...teile.map((teil, i) => el('button', { type: 'button', class: 'btn btn-klein',
    onclick: () => abschnitte[i].scrollIntoView({ behavior: 'smooth' }) }, titel(teil))));
  const dlg = oeffne([t(name)], nav, ...abschnitte);
  dlg.classList.add('recht-dialog');
  if (start !== teile[0]) abschnitte[teile.indexOf(start)].scrollIntoView();
  return dlg;
}
