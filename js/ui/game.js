// Spielansicht: pro Land Flagge + Name und Karten je Eigenschaft (Lernen: umdrehen + einstufen, Testen: Eingabe).
import { formatValue } from '../data/format.js';
import { getRank, formatRank } from '../data/rank.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { propFarbe, STATUS } from './theme.js';
import { loadProgress, statusOf, serieVon, GELERNT_AB, GOLD_AB } from '../storage/progress.js';
import { pruefeText } from '../data/textpruefung.js';
import { renderSummary } from './summary.js';
import { ABZEICHEN, abzeichenVon } from '../data/abzeichen.js';
import { zeigeFreischaltung } from './sammelkarte.js';
import { spiele } from './toene.js';
import { tagesstand } from '../storage/tagesserie.js';
import { infoButton } from './info.js';
import { wertFormular, rangFormular, textFormular } from './schaetzkarte.js';
import { setzeUmriss } from './umriss.js';
import { ORT_FELDER } from '../data/orte.js';
import { zeigeInfokarte } from './infokarte.js';
import { t, LOCALE } from '../i18n/index.js';

const fmt = new Intl.NumberFormat(LOCALE);

export function flag(country) {
  const img = el('img', {
    class: 'flag',
    src: `assets/flags/${country.iso2.toLowerCase()}.svg`,
    alt: t('Flagge {land}', { land: country.name_de }),
  });
  img.onerror = () => img.replaceWith(el('div', { class: 'flag flag-fallback' }, country.iso2));
  return img;
}

// Flagge und Name
export function landKopf(country) {
  return el('div', { class: 'country' }, flag(country), el('h2', {}, country.name_de),
    ...(country.status === 'gebiet' ? [el('span', { class: 'gebiet-marke', title: t('Abhängiges oder umstrittenes Gebiet') }, t('Gebiet'))] : []));
}

// Vergleichsgruppe für den Rang: alle Staaten (ohne Gebiete) oder nur die der gewählten Kontinente.
export function rankScope(data, kontinente) {
  const alle = new Set(Object.values(data.staaten).map(c => c.kontinent));
  if (!kontinente || kontinente.length === 0 || [...alle].every(k => kontinente.includes(k))) {
    return { key: 'welt', countries: data.staaten, suffix: '' };
  }
  const countries = Object.fromEntries(Object.entries(data.staaten)
    .filter(([, c]) => kontinente.includes(c.kontinent)));
  const suffix = kontinente.length === 1 ? t(' in {kontinent}', { kontinent: t(kontinente[0]) }) : t(' in der Auswahl');
  return { key: [...kontinente].sort().join(','), countries, suffix };
}

// Hinweis unter dem Textfeld im Testmodus
function texthinweis(prop) {
  if (prop.pruefung === 'person') return t('Nachname genügt');
  if (prop.pruefung === 'liste') return t('Alle nennen, Reihenfolge egal');
  if (prop.alternativen) return t('Auch in Landessprache');
  return '';
}

// Vorderseite im Testmodus. fertig(richtig, text) nach der Prüfung; setEingabe(input) meldet das aktive Feld.
// Namensfragen (Erhebung, Fluss; Fragen in prop.namensfrage/zahlfrage): erst der Name, dann die Zahl – gewusst nur, wenn beides stimmt.
function testFront(country, prop, rank, ctx, abfrage, fertig, setEingabe) {
  if (prop.typ === 'text') {
    return textFormular({ prop, hinweis: texthinweis(prop), pruefe: x => pruefeText(country, prop, x) }, fertig);
  }
  const zahl = cb => (abfrage === 'platz' && rank
    ? rangFormular(prop, rank, cb)
    : wertFormular(country, prop, cb));
  if (!prop.namensfrage || !country[prop.namensfeld]) return zahl(fertig);

  const name = textFormular({
    prop, titel: prop.namensfrage, hinweis: texthinweis(prop),
    pruefe: x => pruefeText(country, prop, x, prop.namensfeld),
  }, (nameOk, nameText) => {
    const z = zahl((zahlOk, zahlText) => fertig(nameOk && zahlOk, `${nameText} · ${zahlText}`));
    z.form.querySelector('.schaetz-titel span').textContent = `${prop.zahlfrage} (${t('Name')} ${nameOk ? '✓' : '✗'})`;
    name.form.replaceWith(z.form);
    setEingabe(z.input);
    z.input.focus({ preventScroll: true });
  });
  return name;
}

const STUFEN_NAME = Object.fromEntries(STATUS);
// „ · noch 2× bis Gefestigt“ (opt.serie = richtige Antworten in Folge)
function bisZurNaechsten({ stufe, serie = 0 }) {
  const [ziel, ab] = stufe === 'gewusst' ? ['Gefestigt', GELERNT_AB] : stufe === 'gelernt' ? ['Verankert', GOLD_AB] : [];
  return ziel ? ' · ' + t('noch {n}× bis {stufe}', { n: ab - serie, stufe: t(ziel) }) : '';
}

// Eine Karte. Alle Karten sind gleich groß; die Wertung sitzt unten auf der Rückseite.
// opt.art "lernen": Umdrehen, dann Gewusst / Nicht gewusst (änderbar); die Stufe steigt über richtige Antworten in Folge.
// opt.art "testen": Eingabe wird geprüft (Texte frei, Zahlen als Wert- bzw. Platz-Schätzung je opt.abfrage);
//   die Wertung lässt sich danach ändern (gilt dann als ungeprüft), außer bei opt.ohneKorrektur.
// opt.onAntwort({ gewusst, korrektur, geprueft, stufe? }); opt.stufe = bisherige Stufe, opt.stichprobe = Gold-Stichprobe.
export function karte(country, prop, index, ctx, opt) {
  const rank = getRank(ctx.scope.countries, prop, country, ctx.scope.key);
  const wert = formatValue(country, prop) ?? '–';
  const ergebnis = el('div', { class: 'card-schaetzung' });
  const box = el('div', { class: 'card', style: propFarbe(prop, index) });

  let antwort = null;
  const markiere = gewusst => {
    box.classList.add('answered');
    box.classList.toggle('is-gewusst', gewusst);
    box.classList.toggle('is-nicht-gewusst', !gewusst);
  };
  const answer = (gewusst, geprueft = false) => {
    if (antwort === gewusst) return;
    const korrektur = antwort !== null;
    antwort = gewusst;
    markiere(gewusst);
    opt.onAntwort({ gewusst, korrektur, geprueft });
  };

  let unten;
  if (opt.ohneKorrektur) {
    unten = el('div', { class: 'card-wertung leer' });
  } else {
    unten = el('div', { class: 'card-wertung' },
      el('button', { type: 'button', class: 'btn btn-ok btn-gewusst', 'aria-label': 'Gewusst', onclick: () => answer(true) },
        icon('ja'), el('span', {}, t('Gewusst'))),
      el('button', { type: 'button', class: 'btn btn-bad btn-nicht', 'aria-label': 'Nicht gewusst', onclick: () => answer(false) },
        icon('nein'), el('span', {}, t('Nicht gewusst'))));
  }

  // Oben die Kategorie, unten die Wertung, dazwischen vertikal zentriert die Antwort.
  const back = el('div', { class: 'card-face card-back' },
    el('div', { class: 'card-label' }, icon(prop.key), prop.label),
    el('div', { class: 'card-mitte' },
      // Hauptstadt, Berg, Fluss: Name antippen öffnet die Infokarte
      ORT_FELDER.includes(prop.key) && country[prop.key] != null
        ? el('button', { type: 'button', class: (wert.length > 24 ? 'card-value long' : 'card-value') + ' ort-link',
          title: t('Infokarte öffnen'), onclick: () => zeigeInfokarte(country, prop, index) }, wert)
        : el('div', { class: wert.length > 24 ? 'card-value long' : 'card-value' }, wert),
      ergebnis,
      ...(rank ? [el('div', { class: 'card-rank', title: prop.platz1 ? t('Platz 1 = {land}', { land: prop.platz1 }) : '' },
        formatRank(rank) + ctx.scope.suffix)] : []),
      ...(opt.art === 'lernen' && opt.stufe && opt.stufe !== 'neu'
        ? [el('div', { class: 'card-bisher' }, t('Bisher: {stufe}', { stufe: t(STUFEN_NAME[opt.stufe]) }) + bisZurNaechsten(opt))] : [])),
    unten);

  let front;
  if (opt.art === 'testen') {
    const f = testFront(country, prop, rank, ctx, opt.abfrage, (richtig, text) => {
      ergebnis.textContent = text;
      box.classList.add('flipped');
      answer(richtig, true);
    }, input => { box.eingabe = input; });
    front = f.form;
    box.eingabe = f.input;
  } else {
    front = el('button', { type: 'button', class: 'card-face card-front', 'aria-label': t('{kategorie} aufdecken', { kategorie: prop.label }),
      onclick: () => { box.classList.add('flipped'); spiele('umdrehen'); } },
      el('span', { class: 'card-icon' }, icon(prop.key)),
      el('div', { class: 'card-label' }, prop.label));
    // Rückseite antippen dreht zurück (außer auf den Knöpfen)
    back.addEventListener('click', e => { if (!e.target.closest('button')) box.classList.remove('flipped'); });
    box.eingabe = null;
  }

  // Info-Knopf liegt über der Karte, nicht in einem anderen Knopf (verschachtelte Buttons sind ungültig).
  box.append(el('div', { class: 'card-inner' }, front, back), infoButton(prop, index));
  if (opt.stichprobe) box.append(el('div', { class: 'card-stichprobe', title: t('Selbst als verankert eingestuft – stimmt das?') }, t('Stichprobe')));
  return box;
}

// session: [{ iso3, props: [key], stichproben?: [key] }]
// hooks: { onAnswer(iso3, key, gewusst, geprueft), onRevise(iso3, key, gewusst), onStufe(iso3, key, stufe, korrektur), onMenu() }
// kontinente: Kontinentfilter der Runde (Rang nur innerhalb dieser Kontinente), null = Welt
// modus: { art: "lernen" | "testen", abfrage: "wert" (Werte schätzen) | "platz" (Platzierung schätzen) }
export function renderGame(root, data, session, hooks, kontinente = null, modus = { art: 'lernen', abfrage: 'wert' }) {
  const props = new Map(data.properties.map(p => [p.key, p]));
  const indices = new Map(data.properties.map((p, idx) => [p.key, idx]));
  const ctx = { scope: rankScope(data, kontinente), alle: data.staaten };
  const total = session.reduce((n, s) => n + s.props.length, 0);
  const results = [];
  let i = 0;
  // Abzeichen der Länder vor der Runde (nur Staaten), danach neue bzw. höhere als Freischaltung zeigen
  const stufeVon = iso3 => { const c = data.staaten[iso3]; return c ? ABZEICHEN.indexOf(abzeichenVon(c, data.properties, loadProgress())) : -1; };
  const vorher = new Map(session.map(s => [s.iso3, stufeVon(s.iso3)]));

  const finish = () => {
    renderSummary(root, data, results, {
      onRepeat: s => renderGame(root, data, s, hooks, kontinente, modus),
      onMenu: hooks.onMenu,
    });
    const neu = [...vorher].map(([iso3, alt]) => [iso3, stufeVon(iso3)]).filter(([iso3, s]) => s > vorher.get(iso3))
      .map(([iso3, s]) => ({ c: data.staaten[iso3], stufe: ABZEICHEN[s] }));
    zeigeFreischaltung(data, neu);
  };

  function show() {
    const { iso3, props: keys, stichproben = [] } = session[i];
    const country = data.countries[iso3];
    const progress = loadProgress();
    let offen = keys.length;

    const bar = el('div', { class: 'progress-bar' }, el('div', { class: 'progress-fill' }));
    const setBar = () => {
      bar.firstChild.style.width = `${(results.length / total) * 100}%`;
    };
    const weiter = el('button', {
      type: 'button', class: 'btn btn-primary btn-big btn-block weiter', disabled: true,
      onclick: () => { i += 1; i < session.length ? show() : finish(); },
    }, i + 1 < session.length ? t('Weiter') : t('Auswertung'));

    // Nach einer Eingabe springt der Fokus ins nächste offene Eingabefeld (flüssig per Tastatur).
    const naechsteEingabe = () => cards.find(c => c.eingabe && !c.eingabe.disabled)?.eingabe;

    const cards = keys.map(key => karte(country, props.get(key), indices.get(key), ctx, {
      art: modus.art,
      abfrage: modus.abfrage,
      stufe: statusOf(progress, iso3, key),
      serie: serieVon(progress, iso3, key),
      stichprobe: stichproben.includes(key),
      onAntwort: ({ gewusst, korrektur, geprueft, stufe }) => {
        if (korrektur) {
          spiele(gewusst ? 'gewusst' : 'nicht_gewusst');
          results.find(r => r.iso3 === iso3 && r.key === key).gewusst = gewusst;
          if (stufe) hooks.onStufe?.(iso3, key, stufe, true);
          else hooks.onRevise?.(iso3, key, gewusst);
          return;
        }
        results.push({ iso3, key, gewusst });
        const vorStufe = statusOf(progress, iso3, key), zielVorher = tagesstand().erreicht;
        if (stufe) hooks.onStufe?.(iso3, key, stufe, false);
        else hooks.onAnswer?.(iso3, key, gewusst, geprueft);
        const neuStufe = statusOf(loadProgress(), iso3, key);
        spiele(!gewusst ? 'nicht_gewusst' : neuStufe === 'gold' && vorStufe !== 'gold' ? 'verankert'
          : neuStufe === 'gelernt' && vorStufe !== 'gelernt' ? 'gefestigt' : 'gewusst');
        if (!zielVorher && tagesstand().erreicht) spiele('tagesziel', 0.5);
        setBar();
        offen -= 1;
        if (offen === 0) weiter.disabled = false;
        (naechsteEingabe() ?? (offen === 0 ? weiter : null))?.focus({ preventScroll: true });
      },
    }));

    root.replaceChildren(el('section', { class: 'game page-narrow' },
      el('header', { class: 'game-head' },
        el('span', {}, t('Land {n} von {max}', { n: fmt.format(i + 1), max: fmt.format(session.length) })),
        el('button', { type: 'button', class: 'link', onclick: finish }, t('Beenden'))),
      bar,
      landKopf(country),
      setzeUmriss(el('div', { class: 'cards' }, ...cards), country),
      weiter));
    setBar();
    window.scrollTo(0, 0);
    naechsteEingabe()?.focus({ preventScroll: true });
  }

  show();
}
