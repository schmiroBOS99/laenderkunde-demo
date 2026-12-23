// Töne (Klangfarbe „Holz“, Entwurf design/toene.html): live per Web Audio erzeugt, keine Audiodateien.
// spiele(name) mit name = umdrehen | gewusst | nicht_gewusst | gefestigt | verankert | abzeichen | tagesziel | herz | rekord
// Ein/Aus: localStorage "toene" ("aus" = stumm), Schalter in den Einstellungen.
const KEY = 'toene';
const LAUT = 0.5;

export const toeneAn = () => localStorage.getItem(KEY) !== 'aus';
export const setzeToene = an => { try { localStorage.setItem(KEY, an ? 'an' : 'aus'); } catch { /* egal */ } };

let ctx = null, master = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = LAUT;
    master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const hz = n => 440 * 2 ** ((n - 69) / 12);
// Holz (Marimba): Grundton + 4. und 10. Teilton, die schneller abklingen
const TEILE = [[1, 1, 1], [4, .35, .35], [10, .08, .15]];
const DAUER = .45, STAERKE = .35;

function ton(c, t, midi, l = 1) {
  for (const [verh, anteil, abkl] of TEILE) {
    const o = c.createOscillator(), g = c.createGain(), ende = t + DAUER * abkl;
    o.frequency.value = hz(midi) * verh;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(STAERKE * anteil * l, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, ende);
    o.connect(g).connect(master);
    o.start(t); o.stop(ende + 0.05);
  }
}

function rauschen(c, t, { dauer, von, bis, laut, q = 0.8 }) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dauer), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  src.connect(f).connect(g).connect(master); src.start(t);
}

// Notenfolgen: [Zeitversatz s, MIDI, Lautstärke]
const folge = (c, t, noten) => noten.forEach(([dt, m, l]) => ton(c, t + dt, m, l));
const TOENE = {
  umdrehen: (c, t) => rauschen(c, t, { dauer: .14, von: 900, bis: 2400, laut: .25 }),
  gewusst: (c, t) => folge(c, t, [[0, 76, .8], [.09, 81, 1]]),
  nicht_gewusst: (c, t) => folge(c, t, [[0, 64, .7], [.12, 60, .6]]),
  gefestigt: (c, t) => folge(c, t, [[0, 72, 1], [.08, 76, 1], [.16, 79, 1], [.26, 84, .9]]),
  verankert: (c, t) => folge(c, t, [[0, 72, 1], [.07, 76, 1], [.14, 79, 1], [.21, 84, 1], [.36, 88, .8], [.36, 79, .5], [.36, 84, .6],
    [.5, 96, .25], [.56, 100, .2], [.62, 103, .15]]),
  abzeichen: (c, t) => folge(c, t, [[0, 67, .8], [.12, 72, .8], [.24, 76, .9], [.42, 72, 1], [.42, 76, .8], [.42, 79, .8], [.42, 84, 1],
    [.75, 91, .3], [.8, 96, .25], [.85, 100, .2], [.9, 103, .15], [.95, 108, .1]]),
  tagesziel: (c, t) => folge(c, t, [[0, 72, .8], [.1, 79, .8], [.2, 84, 1], [.2, 76, .6]]),
  herz: (c, t) => { rauschen(c, t, { dauer: .18, von: 300, bis: 120, laut: .3, q: 1.5 }); folge(c, t + .05, [[0, 63, .7], [.14, 59, .6]]); },
  rekord: (c, t) => folge(c, t, [[0, 72, .7], [.05, 74, .7], [.1, 76, .7], [.15, 79, .8], [.2, 81, .8], [.25, 84, 1]]),
};

// verzoegerung in Sekunden (z. B. Tagesziel nach dem Antwortton)
export function spiele(name, verzoegerung = 0) {
  if (!toeneAn() || !TOENE[name]) return;
  try {
    const c = audio();
    if (c) TOENE[name](c, c.currentTime + 0.02 + verzoegerung);
  } catch { /* Ton ist nur Zugabe */ }
}
