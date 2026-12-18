// Einstellungen einer Runde (Seiten Lernen und Testen): Kategorien, Kontinente, Anzahl; UN-Filter und Lernstand unter „Weitere Optionen“.
import { t, LOCALE, propText } from '../i18n/index.js';
import { loadSettings, saveSettings, selectedProps, LAENDER } from '../storage/settings.js';
import { loadProgress } from '../storage/progress.js';
import { loadVerlauf } from '../storage/verlauf.js';
import { availableCountries, pickSession } from '../data/select.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { farbe, propFarbe, gruppiert, STATUS, statusFarbe } from './theme.js';
import { zeigeAlleEigenschaften } from './info.js';

const KONTINENT_ORDNUNG = ['Afrika', 'Asien', 'Europa', 'Nordamerika', 'Südamerika', 'Ozeanien'];
const LERNSTAENDE = [...STATUS].reverse();   // Neu → Gold
const fmt = new Intl.NumberFormat(LOCALE);

// Pille = verstecktes Eingabefeld + gestylter Text; item: { value, label, style, symbol? }
function pill(type, name, item, checked) {
  return el('label', { class: 'pill', style: item.style, title: item.title ?? '' },
    el('input', { type, name, value: item.value, checked }),
    el('span', { class: 'pill-body' }, ...(item.symbol ? [icon(item.symbol)] : []), item.label));
}

function pillGroup(title, name, items, selected, withAllNone) {
  const head = el('div', { class: 'panel-head' }, el('h2', {}, title));
  const box = el('fieldset', { class: 'panel' }, head);
  if (withAllNone) {
    const set = on => () => {
      box.querySelectorAll(`input[name="${name}"]`).forEach(i => { i.checked = on; });
      box.dispatchEvent(new Event('change', { bubbles: true }));
    };
    head.append(el('div', { class: 'panel-actions' },
      el('button', { type: 'button', class: 'link', onclick: set(true) }, t('Alle')),
      el('button', { type: 'button', class: 'link', onclick: set(false) }, t('Keine'))));
  }
  box.append(el('div', { class: 'pills' },
    ...items.map(it => pill('checkbox', name, it, selected.includes(it.value)))));
  return box;
}

// Eigenschaften als ausklappbare Gruppen-Kacheln („Steckbrief 6/6“); der Kreis-Knopf wählt die ganze Gruppe an/ab.
function propPanel(properties, selected) {
  const box = pillGroup(t('Kategorien'), 'eigenschaft', [], selected, true);
  box.querySelector('.pills').remove();
  box.querySelector('.panel-actions').prepend(el('button', {
    type: 'button', class: 'link', onclick: () => zeigeAlleEigenschaften(properties),
  }, t('Erklärungen')));
  const gruppen = el('div', { class: 'gruppen' });
  gruppiert(properties).forEach(([gruppe, props]) => {
    const pills = el('div', { class: 'pills' }, ...props.map(p => pill('checkbox', 'eigenschaft',
      { value: p.key, label: propText(p, 'label'), style: propFarbe(p, properties.indexOf(p)), symbol: p.key, title: propText(p, 'erklaerung') },
      selected.includes(p.key))));
    const zahl = el('span', { class: 'gruppe-zahl' });
    const alle = el('button', { type: 'button', class: 'gruppe-alle', title: t('Ganze Gruppe an-/abwählen') });
    const details = el('details', { class: 'gruppe', style: farbe('orange') },
      el('summary', {}, alle, el('span', { class: 'gruppe-name' }, t(gruppe)), zahl, icon('pfeil', 'icon gruppe-pfeil')),
      pills);
    details.aktualisieren = () => {
      const inputs = [...pills.querySelectorAll('input')];
      const n = inputs.filter(i => i.checked).length;
      zahl.textContent = `${n}/${inputs.length}`;
      details.classList.toggle('teilweise', n > 0 && n < inputs.length);
      details.classList.toggle('voll', n === inputs.length);
    };
    alle.addEventListener('click', e => {
      e.preventDefault();   // nicht auf-/zuklappen
      const inputs = [...pills.querySelectorAll('input')];
      const an = !inputs.every(i => i.checked);
      inputs.forEach(i => { i.checked = an; });
      box.dispatchEvent(new Event('change', { bubbles: true }));
    });
    details.aktualisieren();
    gruppen.append(details);
  });
  box.append(gruppen);
  box.addEventListener('change', () => gruppen.querySelectorAll('.gruppe').forEach(d => d.aktualisieren()));
  return box;
}

const checked = (form, name) =>
  [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);

// Sitzung direkt aus den gespeicherten Einstellungen (Schnellstart), optional mit Abweichungen.
// Liefert { session, kontinente, modus: { art, abfrage } }.
export function sessionFromSettings(data, overrides = {}) {
  const s = { ...loadSettings(), ...overrides };
  s.eigenschaften = selectedProps(s, data.properties);
  s.kontinente ??= KONTINENT_ORDNUNG;
  return {
    session: pickSession(availableCountries(data, s, loadProgress()), s.anzahl, loadVerlauf(), s.art === 'testen'),
    kontinente: s.kontinente,
    modus: { art: s.art, abfrage: s.modus },
  };
}

// art: "lernen" | "testen" (eigene Seiten #/lernen und #/testen)
// hooks: { onStart(session, kontinente, modus: { art, abfrage }) }
export function renderMenu(root, data, art, hooks) {
  const s = loadSettings();
  const progress = loadProgress();
  const kontinente = KONTINENT_ORDNUNG.filter(k =>
    Object.values(data.countries).some(c => c.kontinent === k));
  const alleProps = data.properties.map(p => p.key);
  const testen = art === 'testen';

  const weitere = el('details', { class: 'panel weitere' },
    el('summary', {}, el('h2', {}, t('Weitere Optionen')), el('span', { class: 'weitere-info' })),
    el('fieldset', {},
      el('h3', {}, t('Länder')),
      el('div', { class: 'pills' },
        ...LAENDER.map(([value, label]) => pill('radio', 'laender', { value, label: t(label), style: farbe('orange') }, s.laender === value))),
      el('p', { class: 'panel-hinweis' },
        t('„+ sonstige“: Beobachter (Vatikanstadt, Palästina), Taiwan, Kosovo. „+ Gebiete“: abhängige und umstrittene Gebiete wie Grönland, Hongkong oder Westsahara.'))),
    el('fieldset', {},
      el('h3', {}, t('Lernstand')),
      el('div', { class: 'pills' }, ...LERNSTAENDE.map(([value, label]) =>
        pill('checkbox', 'lernstand', { value, label: t(label), style: statusFarbe(value) }, s.lernstand.includes(value)))),
      el('p', { class: 'panel-hinweis' }, t('Nur Karten mit diesen Stufen werden abgefragt.'))));

  const form = el('form', { class: 'menu page-narrow' + (testen ? ' ist-testen' : '') },
    el('h1', {}, testen ? t('Testen') : t('Lernen')),
    el('p', { class: 'menu-intro' }, testen
      ? t('Du tippst die Antworten ein, die App prüft sie. Nur getestete Karten gelten als bestätigt; selbst eingestufte Gold-Karten kommen ab und zu als Stichprobe.')
      : t('Karte umdrehen und selbst einstufen: Nicht gewusst, Gewusst, Gefestigt oder Gold.')),
    propPanel(data.properties, selectedProps(s, data.properties)),
    ...(testen ? [el('fieldset', { class: 'panel' },
      el('div', { class: 'panel-head' }, el('h2', {}, t('Bei Zahlen'))),
      el('div', { class: 'pills' },
        pill('radio', 'modus', { value: 'wert', label: t('Wert schätzen'), style: farbe('blue') }, s.modus !== 'platz'),
        pill('radio', 'modus', { value: 'platz', label: t('Platzierung schätzen'), style: farbe('blue') }, s.modus === 'platz')))] : []),
    pillGroup(t('Kontinente'), 'kontinent',
      kontinente.map(k => ({ value: k, label: t(k), style: farbe('teal') })),
      s.kontinente ?? kontinente, true),
    el('fieldset', { class: 'panel' },
      el('div', { class: 'panel-head' },
        el('h2', {}, t('Anzahl Länder')),
        el('output', { class: 'anzahl-anzeige' })),
      el('input', { type: 'range', name: 'anzahl', min: 1, step: 1, 'aria-label': t('Anzahl Länder') })),
    weitere,
    el('button', { type: 'submit', class: 'btn btn-primary btn-big btn-block start' }, t('Los geht’s')));

  const slider = form.querySelector('input[name="anzahl"]');
  const anzeige = form.querySelector('output');
  const start = form.querySelector('.start');
  let wunsch = s.anzahl;   // gewünschte Anzahl, bleibt erhalten wenn verfügbare Zahl schwankt
  let available = [];

  const read = () => ({
    eigenschaften: checked(form, 'eigenschaft'),
    bekannt: alleProps,
    kontinente: checked(form, 'kontinent'),
    laender: form.querySelector('input[name="laender"]:checked').value,
    art,
    modus: form.querySelector('input[name="modus"]:checked')?.value ?? s.modus,
    lernstand: checked(form, 'lernstand'),
    anzahl: wunsch,
  });

  function update() {
    const settings = read();
    available = availableCountries(data, settings, progress);
    const max = available.length;
    slider.max = Math.max(max, 1);
    slider.value = Math.min(wunsch, max);
    slider.disabled = max === 0;
    start.disabled = max === 0;
    anzeige.value = max === 0
      ? t('Keine Länder passen zur Auswahl')
      : t('{n} von {max}', { n: fmt.format(Number(slider.value)), max: fmt.format(max) });
    const stufen = LERNSTAENDE.filter(([k]) => settings.lernstand.includes(k)).map(([, l]) => t(l));
    weitere.querySelector('.weitere-info').textContent =
      `${t(Object.fromEntries(LAENDER)[settings.laender])} · ${stufen.length ? stufen.join(', ') : t('kein Lernstand')}`;
    saveSettings(settings);
  }

  slider.addEventListener('input', () => { wunsch = Number(slider.value); update(); });
  form.addEventListener('change', update);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const settings = read();
    hooks.onStart(pickSession(available, Number(slider.value), loadVerlauf(), settings.art === 'testen'),
      settings.kontinente, { art: settings.art, abfrage: settings.modus });
  });

  root.replaceChildren(form);
  update();
}
