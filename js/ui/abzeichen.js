// Lernstand-Ansicht „Abzeichen“: ein Abzeichen je Staat (Steckbrief komplett grün / dunkelgrün / Gold), sonst ausgegraut.
// Klick öffnet die Sammelkarte (Briefmarke), von dort die Karten des Landes.
import { t, LOCALE } from '../i18n/index.js';
import { loadProgress } from '../storage/progress.js';
import { el } from './dom.js';
import { zeigeLand } from './map.js';
import { ABZEICHEN, abzeichenVon, steckbrief } from '../data/abzeichen.js';
import { zeigeSammelkarte } from './sammelkarte.js';

const KONTINENTE = ['Afrika', 'Asien', 'Europa', 'Nordamerika', 'Südamerika', 'Ozeanien'];
const fmt = new Intl.NumberFormat(LOCALE);

function flagge(c) {
  const img = el('img', { class: 'abz-flagge', src: `assets/flags/${c.iso2.toLowerCase()}.svg`, alt: '' });
  img.onerror = () => img.replaceWith(el('span', { class: 'abz-flagge abz-code' }, c.iso2));
  return img;
}

// Rundes Abzeichen; stufe = Eintrag aus ABZEICHEN oder null (ausgegraut)
export const plakette = (c, stufe) => el('span', { class: `abz abz-${stufe?.key ?? 'leer'}${stufe?.key === 'gold' ? ' glanz' : ''}` }, flagge(c));

export function renderAbzeichen(root, data) {
  const progress = loadProgress();
  const staaten = Object.values(data.staaten);
  const stufen = new Map(staaten.map(c => [c.iso3, abzeichenVon(c, data.properties, progress)]));
  const anzahl = k => staaten.filter(c => (stufen.get(c.iso3) ? ABZEICHEN.indexOf(stufen.get(c.iso3)) : -1) >= ABZEICHEN.findIndex(a => a.key === k)).length;
  const neu = () => renderAbzeichen(root, data);
  const kategorien = steckbrief(data.properties).map(p => p.label).join(', ');

  root.replaceChildren(
    el('div', { class: 'panel' },
      el('div', { class: 'panel-head' }, el('h2', {}, t('Länderabzeichen'))),
      el('p', { class: 'hint' }, t('Ein Abzeichen bekommst du für ein Land, wenn alle Steckbrief-Karten ({liste}) mindestens grün sind – in Dunkelgrün, wenn alle gefestigt sind, in Gold, wenn alle verankert sind.', { liste: kategorien })),
      el('ul', { class: 'abz-summe' }, ...ABZEICHEN.map(a => el('li', { title: t(a.regel) },
        el('span', { class: `abz abz-klein abz-${a.key}` }), el('strong', {}, t(a.label)),
        ` ${t('{n} von {max}', { n: fmt.format(anzahl(a.key)), max: fmt.format(staaten.length) })}`)))),
    ...KONTINENTE.map(k => {
      const laender = staaten.filter(c => c.kontinent === k).sort((a, b) => a.name_de.localeCompare(b.name_de, LOCALE));
      return el('div', { class: 'panel' },
        el('div', { class: 'panel-head' }, el('h2', {}, t(k)),
          el('span', { class: 'abz-zahl' }, `${fmt.format(laender.filter(c => stufen.get(c.iso3)).length)} / ${fmt.format(laender.length)}`)),
        el('ul', { class: 'abz-raster' }, ...laender.map(c => {
          const s = stufen.get(c.iso3);
          return el('li', {}, el('button', { type: 'button', class: 'abz-knopf',
            title: s ? t(s.label) : t('Noch kein Abzeichen'), onclick: () => zeigeSammelkarte(data, c, s, () => zeigeLand(data, c, neu)) },
          plakette(c, s), el('span', { class: 'abz-name' }, c.name_de)));
        })));
    }));
}
