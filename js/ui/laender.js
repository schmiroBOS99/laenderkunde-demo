// Seite „Länder“ (#/laender): Schnellzugriff auf alle Länder. Land antippen → alle Karten mit Antwort
// (Ansehen oder Üben = abgedeckt) und aufklappbaren Stufen-Knöpfen zum schnellen Einstellen. Zählt nicht als Antwort.
import { t, LOCALE } from '../i18n/index.js';
import { formatValue } from '../data/format.js';
import { ABZEICHEN, abzeichenVon } from '../data/abzeichen.js';
import { loadProgress, statusOf, setStufe } from '../storage/progress.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { gruppiert, statusFarbe, propFarbe, farbe } from './theme.js';
import { oeffne } from './info.js';
import { flag } from './game.js';
import { zeigeFreischaltung } from './sammelkarte.js';

const KONTINENTE = ['Afrika', 'Asien', 'Europa', 'Nordamerika', 'Südamerika', 'Ozeanien'];
const STUFEN = [['nicht_gewusst', 'Nicht gewusst'], ['gewusst', 'Gewusst'], ['gelernt', 'Gefestigt'], ['gold', 'Verankert']];
const SPEICHER = 'abdecken';
const hasValue = (c, key) => c[key] !== null && c[key] !== undefined && c[key] !== '';
const normal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Modus im Dialog: Ansehen (Antworten sichtbar) | Üben (abgedeckt); "1" = Üben
const ueben = () => localStorage.getItem(SPEICHER) === '1';
const setzeUeben = an => { try { localStorage.setItem(SPEICHER, an ? '1' : '0'); } catch { /* egal */ } };

function moduswahl(onChange) {
  const wahl = (wert, text) => el('label', { class: 'pill', style: farbe('blue') },
    el('input', { type: 'radio', name: 'schnell-modus', value: wert, checked: ueben() === (wert === 'ueben'),
      onchange: () => { setzeUeben(wert === 'ueben'); onChange(wert === 'ueben'); } }),
    el('span', { class: 'pill-body' }, t(text)));
  return el('div', { class: 'pills schnell-modus', role: 'radiogroup', 'aria-label': t('Ansicht') },
    wahl('ansehen', 'Ansehen'), wahl('ueben', 'Üben'));
}

function flaggeRund(c) {
  const img = el('img', { class: 'abz-flagge', src: `assets/flags/${c.iso2.toLowerCase()}.svg`, alt: '', loading: 'lazy' });
  img.onerror = () => img.replaceWith(el('span', { class: 'abz-flagge abz-code' }, c.iso2));
  return el('span', { class: 'abz abz-land' }, img);
}

// Dialog: alle Karten eines Landes. Zeile antippen klappt die Stufen-Knöpfe auf (im Üben-Modus deckt es erst auf).
export function zeigeSchnellzugriff(data, c) {
  const progress = loadProgress();
  const vorher = data.staaten[c.iso3] ? ABZEICHEN.indexOf(abzeichenVon(c, data.properties, progress)) : -1;
  const zeilen = [];

  const zeile = (p, index) => {
    let stufe = statusOf(progress, c.iso3, p.key);
    const knoepfe = STUFEN.map(([k, text]) => el('button', { type: 'button', class: 'btn schnell-stufe', style: statusFarbe(k),
      'aria-pressed': String(k === stufe), onclick: () => {
        stufe = k;
        setStufe(c.iso3, p.key, k);
        li.classList.remove(...STUFEN.map(s => `s-rand-${s[0]}`), 's-rand-neu');
        li.classList.add(`s-rand-${k}`);
        knoepfe.forEach((b, i) => b.setAttribute('aria-pressed', String(STUFEN[i][0] === k)));
      } }, t(text)));
    const stufen = el('div', { class: 'schnell-stufen', role: 'group', 'aria-label': t('Stufe') }, ...knoepfe);
    const kopf = el('button', { type: 'button', class: 'schnell-kopfzeile', 'aria-expanded': 'false', onclick: () => {
      if (li.classList.contains('verdeckt')) { li.classList.remove('verdeckt'); auf(true); return; }
      auf(!li.classList.contains('offen'));
    } },
      el('span', { class: 'schnell-name', style: propFarbe(p, index) }, icon(p.key), p.label),
      el('span', { class: 'schnell-wert' },
        el('span', { class: 'schnell-antwort' }, formatValue(c, p) ?? '–'),
        el('span', { class: 'schnell-deckel', 'aria-hidden': 'true' }, t('Aufdecken'))),
      el('span', { class: 'schnell-pfeil', 'aria-hidden': 'true' }));
    const auf = an => { li.classList.toggle('offen', an); kopf.setAttribute('aria-expanded', String(an)); };
    const li = el('li', { class: `schnell-zeile s-rand-${stufe}` + (ueben() ? ' verdeckt' : '') }, kopf, stufen);
    li.auf = auf;
    zeilen.push(li);
    return li;
  };

  const alle = el('button', { type: 'button', class: 'btn schnell-alle', hidden: !ueben(),
    onclick: () => zeilen.forEach(z => z.classList.remove('verdeckt')) }, t('Alle aufdecken'));
  const modus = an => {
    alle.hidden = !an;
    zeilen.forEach(z => { z.classList.toggle('verdeckt', an); z.auf(false); });
  };
  const dlg = oeffne([flag(c), c.name_de],
    el('div', { class: 'schnell-kopf' }, moduswahl(modus), alle),
    el('p', { class: 'hint schnell-hinweis' }, t('Zeile antippen, um die Stufe einzustellen.')),
    ...gruppiert(data.properties).flatMap(([gruppe, props]) => {
      const mit = props.filter(p => hasValue(c, p.key));
      return mit.length ? [el('h3', {}, t(gruppe)), el('ul', { class: 'schnell-liste' },
        ...mit.map(p => zeile(p, data.properties.indexOf(p))))] : [];
    }));
  dlg.classList.add('dialog-schnell');
  // Neues Abzeichen durch die Einstufung → Freischalt-Animation nach dem Schließen
  dlg.addEventListener('close', () => {
    if (!data.staaten[c.iso3]) return;
    const neu = ABZEICHEN.indexOf(abzeichenVon(c, data.properties, loadProgress()));
    if (neu > vorher) setTimeout(() => zeigeFreischaltung(data, [{ c, stufe: ABZEICHEN[neu] }]), 50);
  });
}

export function renderLaender(root, data) {
  const laender = Object.values(data.staaten);
  const panels = KONTINENTE.map(k => {
    const liste = laender.filter(c => c.kontinent === k).sort((a, b) => a.name_de.localeCompare(b.name_de, LOCALE));
    const knoepfe = liste.map(c => el('li', { 'data-name': normal(c.name_de) },
      el('button', { type: 'button', class: 'abz-knopf', onclick: () => zeigeSchnellzugriff(data, c) },
        flaggeRund(c), el('span', { class: 'abz-name' }, c.name_de))));
    const panel = el('div', { class: 'panel' }, el('div', { class: 'panel-head' }, el('h2', {}, t(k))),
      el('ul', { class: 'abz-raster' }, ...knoepfe));
    return { panel, knoepfe };
  });
  const keine = el('p', { class: 'hint', hidden: true }, t('Kein Land gefunden.'));
  const suche = el('input', { type: 'search', class: 'laender-suche', placeholder: t('Land suchen …'), 'aria-label': t('Land suchen'),
    oninput: () => {
      const q = normal(suche.value.trim());
      let treffer = 0;
      for (const { panel, knoepfe } of panels) {
        let n = 0;
        for (const li of knoepfe) { const ja = !q || li.dataset.name.includes(q); li.hidden = !ja; n += ja; }
        panel.hidden = n === 0;
        treffer += n;
      }
      keine.hidden = treffer > 0;
    } });

  root.replaceChildren(el('section', { class: 'laender page-narrow' },
    el('h1', {}, t('Länder')),
    el('div', { class: 'panel laender-leiste' },
      el('p', { class: 'hint' }, t('Land antippen, um alle Antworten zu sehen, dich zu prüfen und die Stufe direkt einzustellen. Zählt nicht für die Tagesserie.')),
      suche),
    keine, ...panels.map(p => p.panel)));
}
