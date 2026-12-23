// Seite „Einstellungen“ (#/einstellungen): Darstellung, Lernen, Hilfe, Über die App – Zeilen wie in Android-Einstellungen.
import { t, sprache, setzeSprache } from '../i18n/index.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { farbe } from './theme.js';
import { oeffne, darstellung, zeigeAnleitung, zeigeAlleEigenschaften } from './info.js';
import { zeigeTour } from './tour.js';
import { toeneAn, setzeToene, spiele } from './toene.js';
import { zeigeRechtliches } from './rechtliches.js';
import { sicherung } from './progress-panel.js';
import { tagesstand, setzeZiel, ZIELE } from '../storage/tagesserie.js';
import { RAENGE } from '../data/raenge.js';
import { ABZEICHEN } from '../data/abzeichen.js';
import { VERSION } from '../funktionen.js';

const symbol = (name, f) => el('span', { class: 'einst-symbol', style: farbe(f) }, icon(name));

// Zeile mit Steuerelement rechts (oder darunter auf schmalen Bildschirmen)
const zeile = (name, f, titel, text, steuer) => el('li', { class: 'einst-zeile' },
  symbol(name, f), el('div', { class: 'einst-text' }, el('strong', {}, titel), text ? el('small', {}, text) : ''), steuer);

// Antippbare Zeile mit Pfeil
const knopf = (name, f, titel, text, onclick) => el('li', {}, el('button', { type: 'button', class: 'einst-zeile einst-knopf', onclick },
  symbol(name, f), el('div', { class: 'einst-text' }, el('strong', {}, titel), text ? el('small', {}, text) : ''),
  el('span', { class: 'einst-pfeil', 'aria-hidden': 'true' }, '›')));

const bereich = (titel, ...zeilen) => el('section', { class: 'panel einst-bereich' },
  el('h2', {}, titel), el('ul', { class: 'einst-liste' }, ...zeilen));

function sprachwahl() {
  const wahl = (wert, text) => el('label', { class: 'pill', style: farbe('blue') },
    el('input', { type: 'radio', name: 'sprache', value: wert, checked: sprache === wert,
      onchange: () => setzeSprache(wert) }),
    el('span', { class: 'pill-body', lang: wert }, text));
  return el('div', { class: 'pills', role: 'radiogroup', 'aria-label': t('Sprache') },
    wahl('de', 'Deutsch'), wahl('en', 'English'));
}

function toenewahl() {
  const wahl = (an, text) => el('label', { class: 'pill', style: farbe('teal') },
    el('input', { type: 'radio', name: 'toene', checked: toeneAn() === an,
      onchange: () => { setzeToene(an); spiele('gewusst'); } }),
    el('span', { class: 'pill-body' }, t(text)));
  return el('div', { class: 'pills', role: 'radiogroup', 'aria-label': t('Töne') }, wahl(true, 'An'), wahl(false, 'Aus'));
}

function zielwahl() {
  const ziel = el('select', { class: 'einst-select', 'aria-label': t('Tagesziel'),
    onchange: () => setzeZiel(Number(ziel.value)) },
  ...ZIELE.map(n => el('option', { value: n, selected: n === tagesstand().ziel }, t('{n} Karten', { n }))));
  return ziel;
}

const marke = (cls, text) => el('span', { class: cls }, t(text));

export function renderEinstellungen(root, data, onChange) {
  const anleitung = () => zeigeAnleitung({
    raenge: RAENGE.map(r => [marke(`rang rang-${r.key}`, r.label), t(r.regel)]),
    abzeichen: ABZEICHEN.map(a => [el('span', { class: `abz abz-klein abz-${a.key}` }), el('span', {}, el('strong', {}, t(a.label)), `: ${t(a.regel)}`)]),
  });
  root.replaceChildren(el('section', { class: 'page-narrow einstellungen' },
    el('h1', {}, t('Einstellungen')),
    bereich(t('Darstellung'),
      zeile('design', 'purple', t('Design'), '', darstellung()),
      zeile('sprache', 'blue', t('Sprache'), '', sprachwahl()),
      zeile('lautsprecher', 'teal', t('Töne'), t('Kurze Klänge beim Lernen und für Erfolge'), toenewahl())),
    bereich(t('Lernen'),
      zeile('flamme', 'orange', t('Tagesziel'), t('Beantwortete Karten pro Tag für die Tagesserie'), zielwahl()),
      knopf('export', 'green', t('Lernstand sichern'), t('Exportieren, importieren oder zurücksetzen'),
        () => oeffne([t('Lernstand sichern')], ...sicherung(onChange)))),
    bereich(t('Hilfe'),
      knopf('pfeil', 'yellow', t('Tour starten'), t('Die wichtigsten Funktionen in zehn Schritten'), zeigeTour),
      knopf('info', 'teal', t('So funktioniert’s'), t('Lernen, Stufen, Ränge, Abzeichen und mehr'), anleitung),
      knopf('karten', 'pink', t('Kategorien erklärt'), t('Was jede Kategorie misst und woher die Daten stammen'),
        () => zeigeAlleEigenschaften(data.properties))),
    bereich(t('Über die App'),
      knopf('schloss', 'green', t('Datenschutz & Impressum'), t('Keine persönlichen Daten, nichts wird gesendet · Anbieter'), () => zeigeRechtliches('datenschutz')),
      knopf('quellen', 'coral', t('Quellen & Haftung'), t('Daten, Fotos, Aufnahmen, Karten, Software und Haftungsausschluss'), () => zeigeRechtliches('quellen')),
      zeile('globus', 'yellow', t('Terra Cognita'), t('Version {v}', { v: VERSION }), ''))));
}
