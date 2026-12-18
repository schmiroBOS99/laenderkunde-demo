// Eigene Symbole (24×24). Linien in currentColor; zweifarbige Symbole (class "f" = Fläche in --c,
// "w" = helle Fläche, "b" = Fläche in Linienfarbe) bekommen die Klasse "zwei" (braune Kontur).
const PFADE = {
  testen: '<rect class="f" x="4" y="4" width="16" height="17.5" rx="2"/><path class="w" d="M9 2.5h6v3.5H9z"/><path d="M8.5 13.5l2.5 2.5 4.5-5"/>',
  karten: '<rect class="w" x="8" y="2.5" width="12" height="16" rx="2" transform="rotate(10 14 10.5)"/><rect class="f" x="4" y="5" width="12" height="16" rx="2"/><path d="M7.5 10h5M7.5 13.5h3"/>',
  globus: '<circle class="f" cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3c-3 3-3 15 0 18M12 3c3 3 3 15 0 18"/>',
  diagramm: '<rect class="f" x="4" y="12" width="4.2" height="9" rx=".8"/><rect class="f" x="9.9" y="4" width="4.2" height="17" rx=".8"/><rect class="f" x="15.8" y="8.5" width="4.2" height="12.5" rx=".8"/><path d="M2.5 21h19"/>',
  zufall: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  wiederholen: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  export: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  import: '<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>',
  loeschen: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  einstellungen: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  hauptstadt: '<path class="f" d="M4 21v-9h16v9z"/><path class="f" d="M6.5 12a5.5 5.5 0 0 1 11 0z"/><path d="M12 6.5V2.5l3 1.2-3 1.2M8 15v3M12 15v3M16 15v3M2.5 21h19"/>',
  unesco: '<path class="f" d="M2.5 9 12 3l9.5 6z"/><rect class="f" x="3" y="18" width="18" height="3" rx=".5"/><path d="M5.5 9v9M9.8 9v9M14.2 9v9M18.5 9v9"/>',
  reisepass: '<rect class="f" x="5" y="2.5" width="14" height="19" rx="2"/><circle class="w" cx="12" cy="10" r="3.7"/><path d="M8.3 10h7.4M12 6.3c1.6 2.1 1.6 5.3 0 7.4M9 17.5h6"/>',
  korruption: '<rect class="w" x="6" y="2.5" width="12" height="10" rx="1"/><path d="M12 5v5"/><path class="f" d="M3 9h18v11.5H3z"/><path d="M3 9l9 6.5L21 9"/>',
  lebenserwartung: '<path class="f" d="M12 21s-9-5.3-9-11.5A5 5 0 0 1 12 6.5a5 5 0 0 1 9 3C21 15.7 12 21 12 21z"/><path d="M6 12h3l1.5-2.5 2 5 1.5-2.5H18"/>',
  alkohol: '<path class="f" d="M5 7.5h10V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M15 10.5h2.5A1.5 1.5 0 0 1 19 12v3.5a1.5 1.5 0 0 1-1.5 1.5H15M8.3 11.5v6M11.7 11.5v6"/><path class="w" d="M4.5 7.5A2.5 2.5 0 0 1 7.2 4a3 3 0 0 1 5.3 0 2.5 2.5 0 0 1 3 3.5z"/>',
  fluss: '<path class="f" d="M6 2c4.5 3-3 6.5 1 10s-3.5 6.5 1 10h6c-4.5-3.5 3-6.5-1-10s3.5-7-1-10z"/>',
  kueste: '<path class="f" d="M9 21l1.5-12h3L15 21z"/><path class="w" d="M9.5 9h5V6L12 3.5 9.5 6z"/><path d="M2 21h20M10.2 14.5h3.6M3.5 6.5l3 1M20.5 6.5l-3 1"/>',
  sprache: '<path class="w" d="M11 10h10v8h-1.5v3l-4-3H11z"/><path class="f" d="M3 3.5h12v8.5H8.5l-4 3v-3H3z"/><path d="M6.5 7.7h5M14 14h4"/>',
  religion: '<rect class="f" x="8.5" y="10" width="7" height="11" rx="1"/><path class="w" d="M12 2.5c2.2 2.6 2.2 4.8 0 6-2.2-1.2-2.2-3.4 0-6z"/><path d="M12 8.5V10M5 21h14"/>',
  touristen: '<path class="f" d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle class="w" cx="12" cy="13.5" r="4"/><path d="M17.5 10.5h.01"/>',
  einwohner: '<path class="f" d="M13.4 15.6A5.2 5.2 0 0 1 21.5 20h-6"/><circle class="f" cx="17" cy="9.5" r="2.6"/><path class="f" d="M2.5 20.5a6.5 6.5 0 0 1 13 0z"/><circle class="f" cx="9" cy="8" r="3.5"/>',
  flaeche: '<path class="f" d="M5 5.5l5.5-2 4 2.5 5-1 1 6.5-2 3.5 1 4.5-6.5 1-3.5-2.5-4.5 1-1-6 2-4z"/><path d="M9 10.5h6M9 14h4"/>',
  hoechster_punkt: '<path class="f" d="M2 20.5 9.5 7.5l3.5 6 2.7-3.8 6.3 10.8z"/><path class="w" d="M7.3 11.3 9.5 7.5l2.2 3.8-1.1-.6-1.1.9-1.1-.9z"/><path d="M9.5 7.5V2.5l3 1.2-3 1.2"/>',
  bip: '<path class="f" d="M5 14v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4z"/><path class="f" d="M5 6.5v7c0 1.7 3.1 3 7 3s7-1.3 7-3v-7z"/><ellipse class="w" cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 10c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
  geburtenrate: '<path class="f" d="M3.5 10.5h15a7.5 7.5 0 0 1-15 0z"/><path class="w" d="M11 10.5V3.2a7.3 7.3 0 0 1 7.5 7.3z"/><circle cx="7" cy="20.5" r="1.6"/><circle cx="15" cy="20.5" r="1.6"/><path d="M18.5 10.5l1.5-3h2"/>',
  medianalter: '<rect class="f" x="3.5" y="11" width="17" height="10" rx="1.5"/><path d="M3.5 15c2 1.5 4.3 1.5 5.7 0s4.3-1.5 5.7 0 4.3 1.5 5.6 0M8 11V8M12 11V8M16 11V8"/><path class="b" d="M8 3.5c.9 1 .9 2.2 0 2.7-.9-.5-.9-1.7 0-2.7zM12 3.5c.9 1 .9 2.2 0 2.7-.9-.5-.9-1.7 0-2.7zM16 3.5c.9 1 .9 2.2 0 2.7-.9-.5-.9-1.7 0-2.7z"/>',
  militaer: '<path class="f" d="M12 2.5 4 5.5v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10v-6z"/><path class="w" d="M12 7.5l1.3 2.7 3 .4-2.2 2 .6 3L12 14.1l-2.7 1.5.6-3-2.2-2 3-.4z"/>',
  glueck: '<circle class="f" cx="12" cy="12" r="9"/><path d="M7.8 13.5a5 5 0 0 0 8.4 0M9 9v1M15 9v1"/>',
  mordrate: '<path class="f" d="M6 18v-6a6 6 0 0 1 12 0v6z"/><rect class="w" x="3.5" y="18" width="17" height="3" rx="1"/><path d="M12 2v2M4.2 5.2l1.5 1.5M19.8 5.2l-1.5 1.5M9.5 12a2.5 2.5 0 0 1 2.5-2.5"/>',
  wald: '<circle class="f" cx="16.5" cy="9" r="5"/><path class="f" d="M7.5 3 2.5 14.5h10z"/><path d="M7.5 14.5V21M16.5 14v7M2 21h20"/>',
  olympia: '<path class="w" d="M6.5 2h4.5l2.8 6H9.3zM17.5 2H13l-1.4 3"/><circle class="f" cx="12" cy="15" r="6.5"/><path d="M11 13l1.5-1v6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  niederschlag: '<path class="f" d="M7 15a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.7 1.3A3.4 3.4 0 0 1 17 15z"/><path d="M8 18l-1 3M12.5 18l-1 3M17 18l-1 3"/>',
  wohneigentum: '<path class="f" d="M4.5 10.5 12 4.5l7.5 6V21h-15z"/><path d="M2 12 12 3.5 22 12"/><path class="w" d="M10 21v-5.5h4V21"/>',
  bip_kopf: '<path class="f" d="M2.5 21a6.5 6.5 0 0 1 13 0z"/><circle class="f" cx="9" cy="7" r="3.5"/><circle class="w" cx="17.5" cy="14.5" r="4.5"/><path d="M17.5 12.3v4.4"/>',
  temperatur: '<path class="f" d="M9 14.5V5a3 3 0 0 1 6 0v9.5a5 5 0 1 1-6 0z"/><path d="M12 9v8.5M18.5 6h2.5M18.5 10h2.5"/>',
  fifa: '<circle class="f" cx="12" cy="12" r="9"/><path class="b" d="M12 8.5l3 2.2-1.1 3.5h-3.8L9 10.7z"/><path d="M12 8.5V3.5M15 10.7l4.3-1.5M13.9 14.2l2.6 3.6M10.1 14.2l-2.6 3.6M9 10.7 4.7 9.2"/>',
  pfeil: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  staatsoberhaupt: '<path class="f" d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5.5 15.5h13"/><path class="b" d="M12 9.5l1 1.5-1 1.5-1-1.5z"/>',
  regierungschef: '<path class="f" d="M4.5 21a7.5 7.5 0 0 1 15 0z"/><circle class="f" cx="12" cy="6.5" r="3.5"/><path class="b" d="M12 13.5l-1.3 2 1.3 4.5 1.3-4.5z"/>',
  ja: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  nein: '<path d="M6 6l12 12M18 6 6 18"/>',
  punkt: '<circle cx="12" cy="12" r="4"/>',
  flamme: '<path class="f" d="M12 21c-4 0-7-2.7-7-6.5 0-3.5 3-5.5 3.5-9 2 1.5 3 3.5 3 5.5 1-1 1.5-2.5 1.5-3.5 2.5 2 5 4.6 5 7 0 3.8-3 6.5-6 6.5z"/><path class="w" d="M12 21c-1.7 0-3-1.2-3-2.8 0-1.6 1.6-2.7 3-4.7 1.4 2 3 3.1 3 4.7 0 1.6-1.3 2.8-3 2.8z"/>',
  lautsprecher: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  herz: '<path class="f" d="M12 20.5s-8.5-5-8.5-11A4.7 4.7 0 0 1 12 6.8a4.7 4.7 0 0 1 8.5 2.7c0 6-8.5 11-8.5 11z"/>',
};

export function icon(name, cls = 'icon') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const inhalt = PFADE[name] ?? PFADE.punkt;
  svg.setAttribute('class', inhalt.includes('class="') ? cls + ' zwei' : cls);
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = inhalt;
  return svg;
}
