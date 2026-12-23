// Einstieg: Daten laden, Seiten über den URL-Hash wechseln (#/, #/lernen, #/testen, #/karte, #/abzeichen, #/lernstand, #/leben, #/einstellungen).
import { TESTMODUS } from './funktionen.js';
import { t } from './i18n/index.js';
import { loadData } from './data/load.js';
import { renderHome } from './ui/home.js';
import { renderMenu, sessionFromSettings } from './ui/menu.js';
import { renderGame } from './ui/game.js';
import { renderLaender } from './ui/laender.js';
import { renderProgressPage } from './ui/progress-panel.js';
import { renderLeben } from './ui/leben.js';
import { recordAnswer, reviseAnswer, setStufe } from './storage/progress.js';
import { zaehleKarte } from './storage/tagesserie.js';
import { el } from './ui/dom.js';
import { icon } from './ui/icons.js';
import { setzeDaten } from './ui/info.js';
import { renderEinstellungen } from './ui/einstellungen.js';
import { zeigeTour, tourGesehen } from './ui/tour.js';
import { merkeVerlauf } from './storage/verlauf.js';
import { ebene, ebenenVerwerfen, popstateBehandelt } from './ui/zurueck.js';
import { startNativ } from './native.js';

const root = document.getElementById('app');
document.title = t('Terra Cognita');
document.querySelector('.logo-text').textContent = t('Terra Cognita');
const nav = document.getElementById('nav');

const SEITEN = [
  ['#/lernen', 'Lernen', 'karten'],
  ...(TESTMODUS ? [['#/testen', 'Testen', 'testen']] : []),
  ['#/laender', 'Länder', 'globus'],
  ['#/lernstand', 'Lernstand', 'diagramm'],
  ['#/einstellungen', 'Einstellungen', 'einstellungen'],
];

nav.replaceChildren(
  ...SEITEN.map(([href, text, symbol]) => el('a', { href }, icon(symbol), el('span', {}, t(text)))));

async function init() {
  startNativ();
  const data = await loadData();
  setzeDaten(data);

  // Jede beantwortete Karte (nicht die Korrektur) zählt für die Tagesserie.
  const spielHooks = {
    onAnswer: (iso3, key, gewusst, geprueft) => { recordAnswer(iso3, key, gewusst, geprueft); zaehleKarte(); },
    onRevise: reviseAnswer,
    onStufe: (iso3, key, stufe, korrektur) => {
      setStufe(iso3, key, stufe, { zaehlen: true, korrektur });
      if (!korrektur) zaehleKarte();
    },
    onMenu: () => go('#/'),
  };
  const play = (session, kontinente, modus) => {
    if (session.length === 0) return alert(t('Keine passenden Karten gefunden.'));
    merkeVerlauf(session.map(s => s.iso3));
    ebene(() => render());   // „Zurück“ im Spiel führt zur Seite, von der es gestartet wurde
    renderGame(root, data, session, spielHooks, kontinente, modus);
  };
  const playSettings = overrides => {
    const { session, kontinente, modus } = sessionFromSettings(data, overrides);
    play(session, kontinente, modus);
  };

  const routes = {
    '#/': () => renderHome(root, data, {
      onQuick: art => playSettings({ art }),
      onRepeat: () => playSettings({ art: 'lernen', lernstand: ['nicht_gewusst'] }),
    }),
    '#/lernen': () => renderMenu(root, data, 'lernen', { onStart: play }),
    ...(TESTMODUS ? { '#/testen': () => renderMenu(root, data, 'testen', { onStart: play }) } : {}),
    '#/karte': () => renderProgressPage(root, data, 'karte', render),
    '#/lernstand': () => renderProgressPage(root, data, 'uebersicht', render),
    '#/abzeichen': () => renderProgressPage(root, data, 'abzeichen', render),
    '#/leben': () => renderLeben(root, data, spielHooks),
    '#/laender': () => renderLaender(root, data),
    '#/einstellungen': () => renderEinstellungen(root, data, render),
  };

  let gerendert = null;
  function render() {
    ebenenVerwerfen();
    const hash = routes[location.hash] ? location.hash : '#/';
    gerendert = location.hash;
    const navHash = ['#/karte', '#/abzeichen'].includes(hash) ? '#/lernstand' : hash;   // Ansichten im Lernstand
    nav.querySelectorAll('a').forEach(a =>
      a.toggleAttribute('aria-current', a.getAttribute('href') === navHash));
    nav.querySelector('[aria-current]')?.setAttribute('aria-current', 'page');
    routes[hash]();
    window.scrollTo(0, 0);
  }

  // Gleicher Hash (z. B. aus dem Spiel zurück auf "Lernen") löst kein hashchange aus.
  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#/"]');
    if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); render(); }
  });

  window.addEventListener('hashchange', render);
  // Zurück ohne Hash-Wechsel (Eintrag eines Spiels/Dialogs): Ebene schließen bzw. Seite neu zeigen.
  window.addEventListener('popstate', () => {
    if (!popstateBehandelt() && location.hash === gerendert) render();
  });
  render();
  if (!tourGesehen()) zeigeTour();   // erster Start
}

init().catch(err => {
  root.textContent = t('Daten konnten nicht geladen werden.');
  console.error(err);
});
