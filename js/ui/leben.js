// Testmodus „3 Leben“: eine Kategorie, Länder in Zufallsfolge, bis drei Fehler. Rekord je Kategorie und Abfrageart.
// Länderfilter (Kontinente, UN) und Abfrageart (Wert/Platz) aus den Menü-Einstellungen.
import { t, LOCALE } from '../i18n/index.js';
import { loadSettings, saveSettings, laenderErlaubt } from '../storage/settings.js';
import { loadRekorde, rekordKey, meldeErgebnis } from '../storage/rekorde.js';
import { spiele } from './toene.js';
import { karte, landKopf, rankScope } from './game.js';
import { setzeUmriss } from './umriss.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { farbe, propFarbe, gruppiert } from './theme.js';

const LEBEN = 3;
const fmt = new Intl.NumberFormat(LOCALE);

function mischen(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function laenderFuer(data, prop, s) {
  return Object.values(data.countries)
    .filter(c => !s.kontinente || s.kontinente.includes(c.kontinent))
    .filter(c => laenderErlaubt(c, s))
    .filter(c => c[prop.key] !== null && c[prop.key] !== undefined && c[prop.key] !== '');
}

// hooks: { onAnswer(iso3, key, gewusst, geprueft) }
export function renderLeben(root, data, hooks) {
  const s = loadSettings();
  const rekorde = loadRekorde();
  const abfrage = s.modus === 'platz' ? 'platz' : 'wert';

  const wahl = (wert, text) => el('label', { class: 'pill', style: farbe('blue') },
    el('input', { type: 'radio', name: 'abfrage', value: wert, checked: abfrage === wert,
      onchange: () => { saveSettings({ ...loadSettings(), modus: wert }); renderLeben(root, data, hooks); } }),
    el('span', { class: 'pill-body' }, text));

  root.replaceChildren(el('section', { class: 'leben page-narrow' },
    el('h1', {}, t('3 Leben')),
    el('p', { class: 'leben-intro' },
      t('Wähle eine Kategorie. Du bekommst Land für Land – nach drei Fehlern ist Schluss. Länderauswahl (Kontinente, UN-Staaten/sonstige/Gebiete) wie unter „Lernen“ eingestellt.')),
    el('div', { class: 'pills leben-abfrage' }, wahl('wert', 'Werte schätzen'), wahl('platz', 'Platzierung schätzen')),
    ...gruppiert(data.properties).map(([gruppe, props]) => el('div', { class: 'panel leben-gruppe' },
      el('h2', {}, gruppe),
      el('div', { class: 'leben-liste' }, ...props.map(p => {
        const n = laenderFuer(data, p, s).length;
        const rekord = rekorde[rekordKey(p.key, abfrage)];
        return el('button', { type: 'button', class: 'btn leben-kat', style: propFarbe(p, data.properties.indexOf(p)),
          disabled: n === 0, onclick: () => spiel(root, data, p, abfrage, hooks) },
          icon(p.key), el('span', {}, p.label),
          el('small', {}, rekord ? t('Rekord {n}', { n: fmt.format(rekord) }) : '–'));
      }))))));
  window.scrollTo(0, 0);
}

function herzen(leben) {
  return el('span', { class: 'herzen', 'aria-label': `${leben} Leben übrig` },
    ...Array.from({ length: LEBEN }, (_, i) => el('span', { class: i < leben ? 'herz' : 'herz leer' }, '♥')));
}

function spiel(root, data, prop, abfrage, hooks) {
  const s = loadSettings();
  const index = data.properties.indexOf(prop);
  const ctx = { scope: rankScope(data, s.kontinente), alle: data.staaten };
  const rekordVorher = loadRekorde()[rekordKey(prop.key, abfrage)] ?? 0;
  let stapel = [];
  let leben = LEBEN;
  let punkte = 0;

  function runde() {
    if (stapel.length === 0) stapel = mischen(laenderFuer(data, prop, s));
    const country = stapel.pop();
    const weiter = el('button', { type: 'button', class: 'btn btn-primary btn-big btn-block weiter', disabled: true,
      onclick: () => (leben > 0 ? runde() : ende()) }, t('Weiter'));
    const kopf = el('header', { class: 'game-head leben-kopf' });
    const zeigeKopf = () => kopf.replaceChildren(herzen(leben),
      el('span', {}, t('{n} richtig · Rekord {r}', { n: fmt.format(punkte), r: fmt.format(Math.max(rekordVorher, punkte)) })),
      el('button', { type: 'button', class: 'link', onclick: ende }, 'Beenden'));
    zeigeKopf();

    const k = karte(country, prop, index, ctx, {
      art: 'testen', abfrage, ohneKorrektur: true,
      onAntwort: ({ gewusst }) => {
        hooks.onAnswer?.(country.iso3, prop.key, gewusst, true);
        if (gewusst) punkte += 1; else leben -= 1;
        spiele(gewusst ? 'gewusst' : 'herz');
        zeigeKopf();
        weiter.textContent = leben > 0 ? t('Weiter') : t('Ergebnis');
        weiter.disabled = false;
        weiter.focus({ preventScroll: true });
      },
    });
    root.replaceChildren(el('section', { class: 'game page-narrow' },
      kopf,
      landKopf(country),
      setzeUmriss(el('div', { class: 'cards cards-eins' }, k), country),
      weiter));
    window.scrollTo(0, 0);
    k.eingabe?.focus({ preventScroll: true });
  }

  function ende() {
    const neu = meldeErgebnis(prop.key, abfrage, punkte);
    if (neu) spiele('rekord');
    root.replaceChildren(el('section', { class: 'summary page-narrow' },
      el('h1', {}, t('3 Leben: {kategorie}', { kategorie: prop.label })),
      el('div', { class: 'summary-score', style: farbe(neu ? 'yellow' : 'blue') },
        el('span', { class: 'score-pct' }, fmt.format(punkte)),
        el('span', { class: 'score-text' }, neu
          ? (rekordVorher ? t('Neuer Rekord! (vorher {n})', { n: fmt.format(rekordVorher) }) : t('Erster Rekord!'))
          : t('richtig · Rekord {n}', { n: fmt.format(rekordVorher) }))),
      el('div', { class: 'summary-actions' },
        el('button', { type: 'button', class: 'btn btn-primary btn-big btn-block',
          onclick: () => spiel(root, data, prop, abfrage, hooks) }, icon('wiederholen'), t('Nochmal')),
        el('button', { type: 'button', class: 'btn btn-block', onclick: () => renderLeben(root, data, hooks) },
          t('Andere Kategorie')))));
    window.scrollTo(0, 0);
  }

  runde();
}
