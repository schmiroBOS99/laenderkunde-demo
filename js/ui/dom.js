// Kleiner DOM-Helfer: el('div', { class: 'x', onclick }, ...kinder)
// Feste Texte (Kinder sowie title/aria-label/placeholder) werden übersetzt, wenn en.js sie kennt.
import { auto } from '../i18n/index.js';

const TEXT_ATTR = new Set(['title', 'aria-label', 'placeholder']);

export function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    const w = TEXT_ATTR.has(k) ? auto(v) : v;
    if (k === 'class') e.className = w;
    else if (k in e) e[k] = w;
    else e.setAttribute(k, w);
  }
  e.append(...children.map(auto));
  return e;
}
