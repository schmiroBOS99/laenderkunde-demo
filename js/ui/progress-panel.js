// Lernstand-Seite mit Ansichten Übersicht (Ränge, Fortschritt je Eigenschaft, Export/Import) und Weltkarte.
import { speichereDatei, istApp } from '../native.js';
import { t, LOCALE } from '../i18n/index.js';
import { loadProgress, statusOf, exportProgress, importProgress, resetProgress } from '../storage/progress.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { propFarbe, gruppiert, STATUS } from './theme.js';
import { infoButton, oeffne } from './info.js';
import { rang, RAENGE } from '../data/raenge.js';
import { renderMap } from './map.js';
import { renderAbzeichen } from './abzeichen.js';

const fmt = new Intl.NumberFormat(LOCALE);

// Zählt die Lernstand-Stufen für alle Länder mit Wert.
function zaehle(data, prop, progress) {
  const z = Object.fromEntries(STATUS.map(([k]) => [k, 0]));
  for (const c of Object.values(data.staaten)) {
    if (c[prop.key] === null || c[prop.key] === undefined) continue;
    z[statusOf(progress, c.iso3, prop.key)] += 1;
  }
  return z;
}

// Rangabzeichen, z. B. „Routinier“
export const rangBadge = (r, gross = false) => r
  ? el('span', { class: `rang rang-${r.key}${gross ? ' rang-gross' : ''}`, title: t(r.regel) }, t(r.label))
  : el('span', { class: 'rang rang-leer' }, '–');

function zeigeRaenge() {
  oeffne([t('Wissensränge')],
    el('p', {}, t('Ränge gibt es je Kategorie, je Gruppe und insgesamt – immer über alle Staaten der Welt (ohne Gebiete). Es zählt die Stufe, die du beim Lernen gewählt hast; „abgefragt“ heißt, die Karte hat schon eine Stufe.')),
    el('ul', { class: 'rang-liste' }, ...RAENGE.map(r => el('li', {}, rangBadge(r), ` ${t(r.regel)}`))));
}

function rangPanel(data, progress) {
  const gesamt = rang(data.staaten, data.properties, progress);
  const pct = n => `${Math.round((n / gesamt.z.gesamt) * 100)} %`;
  return el('div', { class: 'panel rang-panel' },
    el('div', { class: 'panel-head' },
      el('h2', {}, t('Dein Rang')),
      el('button', { type: 'button', class: 'link', onclick: zeigeRaenge }, t('Was bedeuten die Ränge?'))),
    el('div', { class: 'rang-gesamt' },
      rangBadge(gesamt.rang, true),
      el('span', { class: 'rang-info' },
        t('{b} abgefragt · {r} rot · {n} Karten (alle Staaten)', { b: pct(gesamt.z.bestaetigt + gesamt.z.rot), r: pct(gesamt.z.rot), n: fmt.format(gesamt.z.gesamt) }))),
    el('ul', { class: 'rang-gruppen' }, ...gruppiert(data.properties).map(([gruppe, props]) =>
      el('li', {}, el('span', {}, t(gruppe)), rangBadge(rang(data.staaten, props, progress).rang)))));
}

function zeile(prop, i, z, r) {
  const gesamt = Object.values(z).reduce((a, b) => a + b, 0);
  const anteil = n => `${(n / gesamt) * 100}%`;
  return el('li', { class: 'stat-row', style: propFarbe(prop, i) },
    el('span', { class: 'stat-icon' }, icon(prop.key)),
    el('div', { class: 'stat-main' },
      el('div', { class: 'stat-label' },
        el('span', { class: 'stat-name' }, prop.label, infoButton(prop, i), rangBadge(r)),
        el('span', { class: 'stat-zahl', title: t('Verankert · gefestigt · gewusst · nicht gewusst / Karten gesamt') },
          `${fmt.format(z.gold)} · ${fmt.format(z.gelernt)} · ${fmt.format(z.gewusst)} · ${fmt.format(z.nicht_gewusst)} / ${fmt.format(gesamt)}`)),
      el('div', { class: 'stat-bar', title: STATUS.map(([k, label]) => `${t(label)} ${z[k]}`).join(', ') },
        // „Neu“ ist der leere Rest des Balkens
        ...STATUS.filter(([k]) => k !== 'neu').map(([k]) =>
          el('span', { class: `s-${k}`, style: `width: ${anteil(z[k])}` })))));
}

// ansicht: "uebersicht" (#/lernstand) | "karte" (#/karte) | "abzeichen" (#/abzeichen)
// onChange wird nach Import/Zurücksetzen aufgerufen (Seite neu aufbauen).
export function renderProgressPage(root, data, ansicht, onChange) {
  const reiter = el('nav', { class: 'reiter', 'aria-label': t('Ansicht') },
    el('a', { href: '#/lernstand' }, icon('diagramm'), t('Übersicht')),
    el('a', { href: '#/karte' }, icon('globus'), t('Weltkarte')),
    el('a', { href: '#/abzeichen' }, icon('abzeichen'), t('Abzeichen')));
  reiter.children[{ karte: 1, abzeichen: 2 }[ansicht] ?? 0].setAttribute('aria-current', 'page');
  const kopf = el('header', { class: 'lernstand-kopf' }, el('h1', {}, t('Lernstand')), reiter);

  if (ansicht === 'abzeichen') {
    const inhalt = el('div', { class: 'abz-seite' });
    root.replaceChildren(el('section', { class: 'page-narrow' }, kopf, inhalt));
    renderAbzeichen(inhalt, data);
    return;
  }

  if (ansicht === 'karte') {
    const inhalt = el('div');
    root.replaceChildren(el('section', { class: 'lernstand-karte' }, kopf, inhalt));
    renderMap(inhalt, data).catch(err => {
      inhalt.textContent = t('Karte konnte nicht geladen werden.');
      console.error(err);
    });
    return;
  }

  const progress = loadProgress();

  root.replaceChildren(el('section', { class: 'page-narrow' },
    kopf,
    rangPanel(data, progress),
    el('div', { class: 'panel' },
      el('div', { class: 'panel-head' },
        el('h2', {}, t('Fortschritt')),
        el('div', { class: 'legend-mini' },
          ...STATUS.flatMap(([k, label]) => [el('span', { class: `dot s-${k === 'neu' ? 'leer' : k}` }), t(label)]))),
      ...gruppiert(data.properties).flatMap(([gruppe, props]) => [
        el('h3', { class: 'stat-group' }, t(gruppe)),
        el('ul', { class: 'stat-list' },
          ...props.map(p => zeile(p, data.properties.indexOf(p), zaehle(data, p, progress),
            rang(data.staaten, [p], progress).rang)))])),
    el('div', { class: 'panel' },
      el('div', { class: 'panel-head' }, el('h2', {}, t('Sichern und übertragen'))),
      ...sicherung(onChange))));
}

// Hinweis, Export/Import/Zurücksetzen (Lernstand und Einstellungen); onChange nach Import/Zurücksetzen.
export function sicherung(onChange) {
  const status = el('p', { class: 'panel-status' });

  const file = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
  file.addEventListener('change', async () => {
    const f = file.files[0];
    if (!f) return;
    try {
      const n = importProgress(await f.text());
      alert(t('{n} Einträge importiert.', { n: fmt.format(n) }));
      onChange();
    } catch {
      status.textContent = t('Import fehlgeschlagen: keine gültige Lernstand-Datei.');
    }
    file.value = '';
  });

  const datum = new Date().toISOString().slice(0, 10);
  return [
    el('p', { class: 'hint' }, t(istApp ? 'Der Lernstand liegt nur auf diesem Gerät und geht beim Deinstallieren verloren. Exportiere ihn als Sicherung oder um ihn auf ein anderes Gerät zu übertragen.'
      : 'Der Lernstand liegt nur in diesem Browser. Exportiere ihn als Sicherung oder um ihn in einem anderen Browser zu importieren.')),
    el('div', { class: 'panel-buttons' },
      el('button', { type: 'button', class: 'btn',
        onclick: () => speichereDatei(exportProgress(), `lernstand-${datum}.json`) }, icon('export'), t('Exportieren')),
      el('button', { type: 'button', class: 'btn', onclick: () => file.click() }, icon('import'), t('Importieren')),
      el('button', { type: 'button', class: 'btn danger', onclick: () => {
        if (confirm(t('Gesamten Lernstand löschen? Das kann nicht rückgängig gemacht werden.'))) {
          resetProgress();
          onChange();
        }
      } }, icon('loeschen'), t('Zurücksetzen'))),
    file,
    status];
}
