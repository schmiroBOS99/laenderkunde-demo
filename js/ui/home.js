// Startseite: Block „Heute“ (Tagesziel, Serie, Jetzt lernen), darunter Kacheln Lernen, Testen, 3 Leben, Lernstand.
import { zeigeRechtliches } from './rechtliches.js';
import { t as tr, LOCALE } from '../i18n/index.js';
import { loadProgress, statusOf } from '../storage/progress.js';
import { rang } from '../data/raenge.js';
import { rangBadge } from './progress-panel.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { farbe } from './theme.js';
import { tagesstand, setzeZiel, ZIELE } from '../storage/tagesserie.js';

const fmt = new Intl.NumberFormat(LOCALE);

// unterknoepfe: Knöpfe unter der Kachel; zusatz: optionales Element in der Kachel (z. B. Rang)
function tile(titel, symbol, farbname, href, unterknoepfe = [], zusatz = null) {
  return el('div', { class: 'tile-group', style: farbe(farbname) },
    el('a', { class: 'tile', href },
      el('span', { class: 'tile-icon' }, icon(symbol)),
      el('span', { class: 'tile-title' }, tr(titel)),
      ...(zusatz ? [zusatz] : [])),
    ...(unterknoepfe.length ? [el('div', { class: 'tile-subs' }, ...unterknoepfe)] : []));
}

const sub = (text, symbol, onclick, disabled = false) =>
  el('button', { type: 'button', class: 'btn', onclick, disabled }, icon(symbol), tr(text));

// Block „Heute“: Tagesziel-Fortschritt, Serie (Tage in Folge mit erreichtem Ziel), Weiter-lernen-Knopf.
function heuteBox(neuZeichnen, weiter) {
  const t = tagesstand();
  const ziel = el('select', { class: 'serie-ziel', 'aria-label': tr('Tagesziel'),
    onchange: () => { setzeZiel(Number(ziel.value)); neuZeichnen(); } },
    ...ZIELE.map(n => el('option', { value: n, selected: n === t.ziel }, tr('{n} Karten', { n }))));
  const tage = t.serie === 1 ? tr('1 Tag') : tr('{n} Tage', { n: fmt.format(t.serie) });
  const anteil = Math.min(100, (t.heute / t.ziel) * 100);
  return el('section', { class: 'heute' + (t.erreicht ? ' erreicht' : ''), style: farbe('yellow') },
    el('div', { class: 'heute-kopf' },
      el('h2', {}, t.erreicht ? tr('Tagesziel geschafft!') : tr('Heute')),
      el('span', { class: 'heute-serie', title: tr('Tage in Folge mit erreichtem Tagesziel') }, icon('flamme'), tage)),
    el('div', { class: 'heute-stand' },
      el('strong', {}, `${fmt.format(t.heute)} / ${fmt.format(t.ziel)}`), tr(' Karten'),
      el('label', { class: 'serie-ziel-label' }, tr('Ziel '), ziel)),
    el('div', { class: 'serie-balken', role: 'progressbar', 'aria-valuenow': Math.round(anteil),
      'aria-valuemin': 0, 'aria-valuemax': 100 }, el('div', { style: `width: ${anteil}%` })),
    el('button', { type: 'button', class: 'btn btn-gross heute-weiter', onclick: weiter },
      icon('karten'), t.erreicht ? tr('Weiterlernen') : tr('Jetzt lernen'), icon('pfeil')));
}

// hooks: { onQuick(art), onRepeat() }
export function renderHome(root, data, hooks) {
  const progress = loadProgress();
  let gesamt = 0;
  let gelernt = 0;
  let gewusst = 0;
  let falsch = 0;
  for (const c of Object.values(data.staaten)) {
    for (const p of data.properties) {
      if (c[p.key] === null || c[p.key] === undefined) continue;
      gesamt += 1;
      const s = statusOf(progress, c.iso3, p.key);
      if (s === 'gelernt' || s === 'gold') gelernt += 1;
      if (s === 'gewusst') gewusst += 1;
      if (s === 'nicht_gewusst') falsch += 1;
    }
  }

  root.replaceChildren(el('section', { class: 'home' },
    el('div', { class: 'home-head' },
      el('h1', {}, tr('Was lernen wir heute?')),
      el('div', { class: 'home-stat' },
        el('span', {}, tr('Karten gelernt')),
        el('strong', {}, `${fmt.format(gelernt)} / ${fmt.format(gesamt)}`),
        el('span', {}, tr('dazu {n} gewusst', { n: fmt.format(gewusst) })))),
    heuteBox(() => renderHome(root, data, hooks), () => hooks.onQuick('lernen')),
    el('div', { class: 'tiles' },
      tile('Lernen', 'karten', 'orange', '#/lernen', [
        sub('Fehler üben', 'wiederholen', hooks.onRepeat, falsch === 0)]),
      tile('Testen', 'testen', 'coral', '#/testen', [
        sub('Schnellstart', 'zufall', () => hooks.onQuick('testen'))]),
      tile('3 Leben', 'herz', 'pink', '#/leben'),
      tile('Lernstand', 'diagramm', 'green', '#/lernstand', [
        el('a', { class: 'btn', href: '#/karte' }, icon('globus'), tr('Weltkarte'))],
      rangBadge(rang(data.staaten, data.properties, progress).rang))),
    el('footer', { class: 'home-fuss' }, ...[['datenschutz', 'Datenschutz'], ['impressum', 'Impressum'], ['quellen', 'Quellen & Lizenzen']]
      .map(([teil, text]) => el('button', { type: 'button', onclick: () => zeigeRechtliches(teil) }, text)))));
}
