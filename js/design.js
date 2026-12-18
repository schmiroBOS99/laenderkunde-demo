// Darstellung Hell / Dunkel / System (localStorage "design"). Klassisches Skript im <head>,
// damit die Klasse "dunkel" vor dem ersten Zeichnen sitzt (kein Aufblitzen).
(function () {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const wahl = () => localStorage.getItem('design') || 'system';
  function anwenden() {
    const w = wahl();
    const dunkel = w === 'dunkel' || (w === 'system' && system.matches);
    document.documentElement.classList.toggle('dunkel', dunkel);
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = dunkel ? '#211710' : '#fdeed6'; });
    document.dispatchEvent(new CustomEvent('design', { detail: { dunkel } }));
  }
  system.addEventListener('change', anwenden);
  window.TCDesign = { wahl, setze(w) { localStorage.setItem('design', w); anwenden(); } };
  anwenden();
})();
