// Angaben des Anbieters für Impressum, Datenschutz und Kontakt – NUR HIER pflegen.
// Platzhalter in [eckigen Klammern] vor der Veröffentlichung ersetzen (Prüfung: platzhalterOffen()).
// Anschrift: ladungsfähig, z. B. c/o-Adresse eines Impressum-Service statt der Wohnadresse.
export const ANBIETER = {
  name: 'Maro Schmitt Rodrigues',
  anschrift: [],   // TODO vor dem offiziellen Launch: ladungsfähige Anschrift (Straße, PLZ Ort)
  land: { de: 'Deutschland', en: 'Germany' },
  email: 'contact.terracognita.geo@gmail.com',
};

// Stand der Rechtstexte (Datenschutz, Impressum)
export const STAND = { de: 'Dezember 2026', en: 'December 2026' };

export const platzhalterOffen = () =>
  !ANBIETER.anschrift.length || [ANBIETER.name, ...ANBIETER.anschrift, ANBIETER.email].some(x => /^\[.*\]$/.test(x));
