// Kompakte Vorderseite einer Schätzkarte: Eingabe + Einheit + Pfeil (Prüfen), eine Hinweiszeile, „Weiß nicht“.
// Wird für Werte (prop.schaetzen) und für Platzierungen (rangSchaetzen) genutzt.
import { t, LOCALE } from '../i18n/index.js';
import { parseZahl, pruefe, formatEingabe, toleranzKurz, toleranzText, rangSchaetzen } from '../data/schaetzen.js';
import { el } from './dom.js';
import { formatNumber } from '../data/format.js';
import { icon } from './icons.js';

const genau = new Intl.NumberFormat(LOCALE, { maximumSignificantDigits: 6 });

// opt: { prop, s (Schätz-Konfiguration), wahr (in Eingabeeinheiten), einheit (Anzeige neben dem Feld),
//        hinweis? (Platz 1), toleranz („Richtig bei …“), titel (Tooltip), vorschau?(x) → Text,
//        alsText(x) → Schätzung für die Rückseite, abwEinheit (Einheit der Abweichung) }
// onFertig(richtig, ergebnistext) nach Prüfen bzw. „Weiß nicht“.
export function schaetzFormular(opt, onFertig) {
  const { prop, s } = opt;
  const input = el('input', {
    type: 'text', inputMode: 'decimal', autocomplete: 'off', class: 'schaetz-input', placeholder: '?',
    'aria-label': `${prop.label}: ${opt.einheit}`,
  });
  const vorschau = el('div', { class: 'schaetz-vorschau' });

  input.addEventListener('input', () => {
    vorschau.classList.remove('fehler');
    const x = parseZahl(input.value);
    vorschau.textContent = opt.vorschau && Number.isFinite(x) ? opt.vorschau(x) : '';
  });

  const fertig = (richtig, text) => {
    form.querySelectorAll('input, button').forEach(e => { e.disabled = true; });
    onFertig(richtig, text);
  };

  const form = el('form', { class: 'card-face card-front schaetz-front', novalidate: true },
    el('div', { class: 'schaetz-titel' }, icon(prop.key), el('span', {}, prop.label)),
    el('div', { class: 'schaetz-zeile' },
      input,
      el('span', { class: 'schaetz-einheit' }, opt.einheit),
      el('button', { type: 'submit', class: 'schaetz-ok', 'aria-label': t('Prüfen'), title: t('Prüfen (Enter)') }, icon('pfeil'))),
    vorschau,
    ...(opt.hinweis ? [el('div', { class: 'schaetz-hinweis' }, opt.hinweis)] : []),
    el('div', { class: 'schaetz-toleranz', title: opt.titel }, opt.toleranz),
    el('button', { type: 'button', class: 'schaetz-weiss-nicht',
      onclick: () => fertig(false, t('Keine Schätzung abgegeben')) }, t('Weiß nicht')));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const x = parseZahl(input.value);
    if (!Number.isFinite(x)) {
      vorschau.textContent = t('Bitte eine Zahl eingeben.');
      vorschau.classList.add('fehler');
      input.focus();
      return;
    }
    const r = pruefe(s, opt.wahr, x);
    const vz = r.abweichung > 0 ? '+' : r.abweichung < 0 ? '−' : '±';
    const abs = Math.abs(r.abweichung);
    const einheit = typeof opt.abwEinheit === 'function' ? opt.abwEinheit(abs) : opt.abwEinheit;
    fertig(r.richtig, t('Deine Schätzung: {s} · Abweichung {a}', { s: opt.alsText(x), a: `${vz}${formatEingabe(abs)} ${einheit}` }));
  });

  return { form, input };
}

// Wert schätzen (Feld "schaetzen"), z. B. Einwohner in Mio.
export function wertFormular(country, prop, onFertig) {
  const s = prop.schaetzen;
  return schaetzFormular({
    prop, s,
    wahr: country[prop.key] / s.faktor,
    einheit: s.einheit,
    toleranz: t('Richtig bei {tol}', { tol: toleranzKurz(s) }),
    titel: t('Richtig bei {tol}', { tol: toleranzText(s) }),
    alsText: x => prop.rundung === 'jahr' ? formatNumber(Math.round(x), 'jahr') : `${formatEingabe(x)} ${s.einheit}`,
    abwEinheit: prop.rundung === 'jahr' ? t('Jahre') : s.einheit,
    // Umrechnung in die normale Einheit, z. B. 0,00044 Tsd. km² → „= 0,44 km²“
    vorschau: s.faktor !== 1 ? x => `= ${genau.format(x * s.faktor)}${prop.einheit ? ' ' + prop.einheit : ''}` : null,
  }, onFertig);
}

// Platzierung schätzen, z. B. „Platz ? von 193“
export function rangFormular(prop, rang, onFertig) {
  const s = rangSchaetzen(rang.von);
  return schaetzFormular({
    prop, s,
    wahr: rang.platz,
    einheit: t('von {n}', { n: rang.von }),
    hinweis: t('Platz 1 = {land}', { land: prop.platz1 || t('höchster Wert') }),
    toleranz: t('Richtig bei ±{n} Plätzen', { n: s.absolut }),
    titel: t('Platz 1 bis {n}, richtig bei {tol}', { n: rang.von, tol: toleranzText(s) }),
    alsText: x => t('Platz {n}', { n: formatEingabe(x) }),
    abwEinheit: n => (n === 1 ? t('Platz') : t('Plätze')),
  }, onFertig);
}

// Freie Texteingabe (Testmodus), z. B. Hauptstadt. opt: { prop, titel?, hinweis, pruefe(text) → bool }
// onFertig(richtig, ergebnistext)
export function textFormular(opt, onFertig) {
  const { prop } = opt;
  const titel = opt.titel ?? prop.label;
  const input = el('input', {
    type: 'text', autocomplete: 'off', autocapitalize: 'words', spellcheck: false,
    class: 'schaetz-input text-input', placeholder: '?', 'aria-label': titel,
  });
  const meldung = el('div', { class: 'schaetz-vorschau' });
  input.addEventListener('input', () => { meldung.textContent = ''; meldung.classList.remove('fehler'); });

  const fertig = (richtig, text) => {
    form.querySelectorAll('input, button').forEach(e => { e.disabled = true; });
    onFertig(richtig, text);
  };
  const form = el('form', { class: 'card-face card-front schaetz-front', novalidate: true },
    el('div', { class: 'schaetz-titel' }, icon(prop.key), el('span', {}, titel)),
    el('div', { class: 'schaetz-zeile' },
      input,
      el('button', { type: 'submit', class: 'schaetz-ok', 'aria-label': t('Prüfen'), title: t('Prüfen (Enter)') }, icon('pfeil'))),
    meldung,
    el('div', { class: 'schaetz-hinweis' }, opt.hinweis ?? ''),
    el('button', { type: 'button', class: 'schaetz-weiss-nicht',
      onclick: () => fertig(false, t('Keine Antwort gegeben')) }, t('Weiß nicht')));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      meldung.textContent = t('Bitte eine Antwort eingeben.');
      meldung.classList.add('fehler');
      input.focus();
      return;
    }
    const richtig = opt.pruefe(text);
    fertig(richtig, t('Deine Antwort: {a}', { a: `${text} ${richtig ? '✓' : '✗'}` }));
  });
  return { form, input };
}
