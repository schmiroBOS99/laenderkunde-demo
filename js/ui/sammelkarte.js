// Sammelkarte (Briefmarke) je Länderabzeichen: Stufe gruen / dunkel / gold (je aufwendiger) oder leer (noch nicht freigeschaltet).
// Bild: Kerngebiet groß, ferne Gebiete (UEBERSEE) in Kästchen in ihrer Himmelsrichtung. Freischalt-Animation nach einer Lernrunde.
// Benötigt d3 (global). Stile: css/sammelkarte.css
import { t, LOCALE } from '../i18n/index.js';
import { formatValue } from '../data/format.js';
import { ABZEICHEN, steckbrief } from '../data/abzeichen.js';
import { umrissTeile } from './umriss.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { oeffne } from './info.js';
import { spiele } from './toene.js';
import { ebene } from './zurueck.js';

// Länder mit weit entfernten Gebieten, die als Kästchen erscheinen (sonst nur das Kerngebiet)
const UEBERSEE = new Set(['FRA', 'PRT', 'NOR', 'ESP', 'NLD']);
const STERNE = { gruen: '★', dunkel: '★★', gold: '★★★' };
const STUFENNAME = { gruen: 'Gewusst', dunkel: 'Gefestigt', gold: 'Verankert' };
const W = 210, H = 150, KW = 46, KH = 34, RAND = 4;   // Bildfeld, Kästchen, Abstand

// Kästchen-Plätze mit Richtung (Grad, 0 = Nord). Nord/Süd liegen leicht versetzt in den Ecken;
// oben unter Nummer und Flagge (OBEN), drei Reihen je Seite.
const OBEN = 34, MITTE = (OBEN + H - RAND - KH) / 2;
const PLAETZE = [['NO', 45, W - RAND - KW, OBEN], ['O', 90, W - RAND - KW, MITTE], ['SO', 135, W - RAND - KW, H - RAND - KH],
  ['SW', 225, RAND, H - RAND - KH], ['W', 270, RAND, MITTE], ['NW', 315, RAND, OBEN]];

function richtung([l1, p1], [l2, p2]) {
  const r = Math.PI / 180, dl = (l2 - l1) * r;
  const y = Math.sin(dl) * Math.cos(p2 * r), x = Math.cos(p1 * r) * Math.sin(p2 * r) - Math.sin(p1 * r) * Math.cos(p2 * r) * Math.cos(dl);
  return (Math.atan2(y, x) / r + 360) % 360;
}
const abstand = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

function pfad(geo, x0, y0, x1, y1) {
  const [lon, lat] = d3.geoCentroid(geo);
  const proj = d3.geoAzimuthalEqualArea().rotate([-lon, -lat]).fitExtent([[x0, y0], [x1, y1]], geo);
  return d3.geoPath(proj)(geo);
}

// SVG-Inhalt des Bildfelds (Kerngebiet + Kästchen) – wird nachgeladen
async function bildInhalt(c) {
  // Bei Ländern mit Überseegebieten zählen nur küstennahe Inseln zum Kerngebiet (Spitzbergen wird ein Kästchen).
  const { kern, gebiete } = await umrissTeile(c, UEBERSEE.has(c.iso3) ? 350 : 900);
  if (!kern) return '';
  const mitte = d3.geoCentroid(kern);
  const frei = [...PLAETZE], kaesten = [];
  if (UEBERSEE.has(c.iso3)) {
    for (const g of gebiete) {
      if (!frei.length) break;
      const r = richtung(mitte, g.mitte);
      // bei Gleichstand (genau Nord/Süd) entscheidet die Seite
      frei.sort((a, b) => abstand(a[1], r) - abstand(b[1], r) || (r % 180 < 90 ? a[2] - b[2] : b[2] - a[2]));
      kaesten.push([frei.shift(), g]);
    }
  }
  const links = kaesten.some(([p]) => p[2] === RAND) ? RAND + KW + 3 : 6;
  const rechts = kaesten.some(([p]) => p[2] !== RAND) ? W - RAND - KW - 3 : W - 6;
  let s = `<path class="sk-land" d="${pfad(kern, links, 6, rechts, H - 6)}"/>`;
  for (const [[, , x, y], g] of kaesten) {
    s += `<rect class="sk-kasten" x="${x}" y="${y}" width="${KW}" height="${KH}" rx="3"/>`
      + `<path class="sk-land" d="${pfad(g.geo, x + 5, y + 5, x + KW - 5, y + KH - 5)}"/>`;
  }
  return s;
}

function flagge(c) {
  const img = el('img', { class: 'bm-flagge', src: `assets/flags/${c.iso2.toLowerCase()}.svg`, alt: '' });
  img.onerror = () => img.replaceWith(el('span', { class: 'bm-flagge bm-code' }, c.iso2));
  return img;
}

// Laufende Nummer: alphabetisch unter allen Staaten (in der App-Sprache)
const nummer = (data, c) => Object.values(data.staaten).sort((a, b) => a.name_de.localeCompare(b.name_de, LOCALE)).indexOf(c) + 1;

// Briefmarke als Element; stufe = 'gruen' | 'dunkel' | 'gold' | null
export function briefmarke(data, c, stufe) {
  const key = stufe ?? 'leer';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'bm-umriss');
  svg.setAttribute('aria-hidden', 'true');
  bildInhalt(c).then(s => { svg.innerHTML = s; });
  const fakten = steckbrief(data.properties).map(p => el('li', {}, icon(p.key),
    el('span', {}, el('small', {}, p.label), el('b', {}, c[p.key] == null || c[p.key] === '' ? '–' : formatValue(c, p)))));
  return el('div', { class: `bm bm-${key}` },
    el('div', { class: 'bm-feld' },
      el('div', { class: 'bm-bild' }, svg,
        el('span', { class: 'bm-wert' }, String(nummer(data, c))),
        el('span', { class: 'bm-ecke' }, flagge(c), el('small', { class: 'bm-kont' }, t(c.kontinent)))),
      el('div', { class: 'bm-name' }, c.name_de),
      el('div', { class: 'bm-unter' }, stufe ? `${t(STUFENNAME[stufe])} ${STERNE[stufe]}` : t('Noch nicht freigeschaltet')),
      el('ul', { class: 'bm-fakten' }, ...fakten),
      ...(stufe === 'gold' ? [stempel()] : [])));
}

function stempel() {
  const d = document.createElement('div');
  d.className = 'bm-stempel';
  d.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="34"/></g>
    <path id="bm-sb" d="M50 50 m-39 0 a39 39 0 1 1 78 0 a39 39 0 1 1 -78 0" fill="none"/>
    <text font-size="9" font-weight="700" fill="currentColor" letter-spacing="2"><textPath href="#bm-sb">TERRA COGNITA · ${t('VERANKERT')} ·</textPath></text>
    <text x="50" y="57" text-anchor="middle" font-size="20" fill="currentColor">★</text></svg>`;
  return d;
}

// Logo in den Farben der Stufe (Ozean, drei Kontinente) für die Rückseite
const LOGOFARBEN = {
  gruen: { ozean: '#2f5f2d', asien: ['#ffffff', '#f1f7e6', '#ffffff', '#d9ecbf'], europa: '#c9e3a3', afrika: '#6f9e3f' },
  dunkel: { ozean: '#1d3b1c', asien: ['#eef6e2', '#cfe3b5', '#eef6e2', '#a9cf73'], europa: '#a9cf73', afrika: '#5e8f3a' },
  gold: { ozean: '#5b3511', asien: ['#f7dc83', '#d4a12a', '#f3d06a', '#a8770f'], europa: '#fff3c4', afrika: '#c48a1c' },
};
let logoText = null;
let logoNr = 0;
async function logo(stufe) {
  logoText ??= await fetch('assets/app/favicon.svg').then(r => r.text());
  const f = LOGOFARBEN[stufe], id = `lg${++logoNr}`;
  const stops = ['#f7dc83', '#d4a12a', '#f3d06a', '#a8770f'];
  let s = logoText.replace(/(id="|url\(#)c(b|m|f|gold)/g, `$1${id}$2`)
    .replaceAll('#2f5d93', f.ozean).replaceAll('#c4492f', f.europa).replaceAll('#6f9150', f.afrika);
  stops.forEach((alt, i) => { s = s.replace(`stop-color="${alt}"`, `stop-color="@${i}"`); });
  f.asien.forEach((neu, i) => { s = s.replace(`stop-color="@${i}"`, `stop-color="${neu}"`); });
  return s;
}

function rueckseite(stufe) {
  const bild = el('div', { class: 'bm-logo' });
  logo(stufe).then(s => { bild.innerHTML = s; });
  return el('div', { class: `bm bm-${stufe} bm-rueck` },
    el('div', { class: 'bm-feld' }, bild, el('div', { class: 'bm-rueck-name' }, 'Terra Cognita')));
}

// Dialog mit der Briefmarke (Abzeichen-Ansicht); weiter = Karten des Landes bearbeiten
export function zeigeSammelkarte(data, c, stufe, onKarten) {
  const dlg = oeffne([c.name_de],
    el('div', { class: 'bm-dialog' }, briefmarke(data, c, stufe?.key ?? null),
      stufe ? '' : el('p', { class: 'hint' }, t(ABZEICHEN[0].regel)),
      el('button', { type: 'button', class: 'btn', onclick: () => { dlg.close(); onKarten(); } }, t('Karten ansehen'))));
  dlg.classList.add('dialog-bm');
}

// Freischalt-Animation für neue Abzeichen nacheinander: liste = [{ c, stufe: Eintrag aus ABZEICHEN }]
export function zeigeFreischaltung(data, liste) {
  if (!liste.length) return;
  const [{ c, stufe }, ...rest] = liste;
  const k = stufe.key;
  const weiter = el('button', { type: 'button', class: 'btn btn-primary' }, rest.length ? t('Nächstes Abzeichen') : t('Weiter'));
  const buehne = el('div', { class: `freischalt freischalt-${k}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': t('Abzeichen freigeschaltet!') },
    el('div', { class: 'freischalt-strahlen' }),
    el('div', { class: 'freischalt-titel' }, t('Abzeichen freigeschaltet!'), el('small', {}, `${c.name_de} · ${t(stufe.label)}`)),
    el('div', { class: 'freischalt-wender' }, el('div', { class: 'freischalt-innen' }, briefmarke(data, c, k), rueckseite(k))),
    weiter);
  document.body.append(buehne);
  requestAnimationFrame(() => buehne.classList.add('an'));
  spiele('abzeichen', 0.45);
  setTimeout(() => konfetti(buehne, k), 1350);
  let zu = false;
  const schliessen = () => {
    if (zu) return;
    zu = true;
    fertig();   // Verlaufseintrag sofort zurücknehmen; die nächste Karte öffnet erst danach ihren eigenen
    buehne.classList.remove('an');
    setTimeout(() => { buehne.remove(); zeigeFreischaltung(data, rest); }, 300);
  };
  const fertig = ebene(schliessen);
  weiter.onclick = schliessen;
  weiter.focus({ preventScroll: true });
}

const KONFETTI = { gruen: ['#a9cf73', '#fff6e6', '#4f7a22', '#d4a12a'], dunkel: ['#437a40', '#a9cf73', '#fff6e6', '#d4a12a'], gold: ['#f7dc83', '#d4a12a', '#fff3c4', '#a8770f'] };
function konfetti(buehne, k) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !buehne.isConnected) return;
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2, d = 160 + Math.random() * 260;
    buehne.append(el('i', { class: 'freischalt-konfetti', style: `background:${KONFETTI[k][i % 4]};--x:calc(-50% + ${Math.cos(a) * d}px);--y:calc(-50% + ${Math.sin(a) * d}px);--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 0.15}s` }));
  }
}
