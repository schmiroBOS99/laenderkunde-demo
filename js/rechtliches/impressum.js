// Angaben des Anbieters für Impressum, Datenschutz und Kontakt – NUR HIER pflegen.
// Platzhalter in [eckigen Klammern] vor der Veröffentlichung ersetzen (Prüfung: platzhalterOffen()).
// Anschrift: ladungsfähig, z. B. c/o-Adresse eines Impressum-Service statt der Wohnadresse.
export const ANBIETER = {
  name: '[Vorname Nachname]',
  anschrift: ['[c/o Impressum-Service]', '[Straße Hausnummer]', '[PLZ Ort]'],
  land: { de: 'Deutschland', en: 'Germany' },
  email: '[kontakt@example.org]',
};

// Stand der Rechtstexte (Datenschutz, Impressum)
export const STAND = { de: 'Dezember 2026', en: 'December 2026' };

export const platzhalterOffen = () =>
  [ANBIETER.name, ...ANBIETER.anschrift, ANBIETER.email].some(x => /^\[.*\]$/.test(x));
