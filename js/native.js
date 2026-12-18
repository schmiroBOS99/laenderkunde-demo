// Anbindung an die Android-App (Capacitor). Im Browser ohne Wirkung.
// Plugins kommen ohne Build-Tool über window.Capacitor.Plugins (von der nativen Hülle eingespielt).
import { sollAppSchliessen } from './ui/zurueck.js';

const cap = window.Capacitor;
export const istApp = !!cap?.isNativePlatform?.();
const P = cap?.Plugins ?? {};

export function startNativ() {
  if (!istApp) return;
  document.documentElement.classList.add('app');
  // Systemschriftgröße (MainActivity, textZoom ist aus): Grundschrift skalieren
  const faktor = window.TCSchrift?.faktor();
  if (faktor && faktor !== 1) document.documentElement.style.fontSize = `${Math.round(faktor * 100)}%`;
  // Zurück-Taste: erst Ebenen/Seiten im Verlauf, auf der Startseite App schließen
  P.App?.addListener('backButton', () => sollAppSchliessen() ? P.App.exitApp() : history.back());
  // Statusleiste: Symbole hell auf dunklem Grund und umgekehrt
  const stil = () => P.StatusBar?.setStyle({
    style: document.documentElement.classList.contains('dunkel') ? 'DARK' : 'LIGHT' }).catch(() => {});
  stil();
  document.addEventListener('design', stil);   // js/design.js: Hell/Dunkel/System
  P.SplashScreen?.hide();
}

// Datei teilen/speichern (Export). Im Browser: Download über einen Link.
export async function speichereDatei(text, dateiname, typ = 'application/json') {
  if (istApp && P.Filesystem && P.Share) {
    const { uri } = await P.Filesystem.writeFile({ path: dateiname, data: text, directory: 'CACHE', encoding: 'utf8' });
    await P.Share.share({ title: dateiname, files: [uri] });
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: typ }));
  const a = Object.assign(document.createElement('a'), { href: url, download: dateiname });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
