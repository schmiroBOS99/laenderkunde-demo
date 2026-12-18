// Zurück-Taste (Browser bzw. Android): Ebenen ohne eigene Route – Spiel und Dialoge – bekommen
// einen eigenen Verlaufseintrag. „Zurück“ schließt zuerst die oberste Ebene, dann gilt der Hash.
const ebenen = [];       // { schliessen } – oberste zuletzt
let still = 0;           // eigene history.back()-Aufrufe, deren popstate ignoriert wird

// Ebene öffnen; liefert fertig(), das beim Schließen über die Oberfläche aufgerufen wird.
export function ebene(schliessen) {
  const e = { schliessen };
  ebenen.push(e);
  history.pushState({ ebene: ebenen.length }, '', location.href);
  return () => {
    const i = ebenen.indexOf(e);
    if (i < 0) return;                  // schon über „Zurück“ geschlossen
    const n = ebenen.length - i;
    ebenen.splice(i);
    still += 1;
    history.go(-n);
  };
}

// Neue Seite gerendert: offene Ebenen verwerfen (ihre Verlaufseinträge bleiben, popstate rendert dann neu).
export function ebenenVerwerfen() {
  ebenen.length = 0;
}

// Liefert true, wenn popstate eine Ebene geschlossen hat oder ignoriert wird.
export function popstateBehandelt() {
  if (still > 0) { still -= 1; return true; }
  const e = ebenen.pop();
  if (!e) return false;
  e.schliessen();
  return true;
}

// Für die Android-Zurück-Taste (Capacitor, Phase 9): auf der Startseite ohne Ebene App schließen.
export function sollAppSchliessen() {
  return ebenen.length === 0 && (location.hash === '' || location.hash === '#/');
}
