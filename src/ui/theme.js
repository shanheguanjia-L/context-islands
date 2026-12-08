/*
 * 風格主題切換（預覽用）
 * 網址帶 ?theme=<id> 才會套用主題；不帶參數時什麼都不做，網站維持原本深色外觀。
 * 選了主題時才去 Google Fonts 載入該主題需要的字型。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && root.document) api.applyFromLocation(root);
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const GF = 'https://fonts.googleapis.com/css2?display=swap&family=';
  const THEMES = {
    'sunny-archipelago': ['Nunito:wght@400;600;700;800'],
    'warm-paper-study': ['Noto+Serif+TC:wght@400;600;700', 'IBM+Plex+Mono:wght@400;600'],
    'matcha-calm-studio': ['Nunito+Sans:wght@400;600;700;800'],
    'cozy-pixel-rpg': ['Pixelify+Sans:wght@500;700', 'Silkscreen', 'VT323'],
    'sakura-stationery': ['Zen+Maru+Gothic:wght@400;500;700'],
    'tactical-night': [],
    'claymorphism-playground': ['Fredoka:wght@500;600;700', 'Nunito:wght@400;600;700;800'],
    'swiss-blueprint': ['Space+Grotesk:wght@400;500;700', 'IBM+Plex+Mono:wght@400;600'],
    'lofi-study-cafe': ['Fraunces:opsz,wght@9..144,500;9..144,700', 'Noto+Serif+TC:wght@500;700', 'JetBrains+Mono:wght@400;700'],
    'aurora-glass': ['Plus+Jakarta+Sans:wght@400;600;700;800'],
    'storybook-sketch': ['Lora:ital,wght@0,400;0,600;0,700;1,700', 'Noto+Serif+TC:wght@400;700', 'Patrick+Hand'],
    'neo-pop-zine': ['Archivo+Black', 'Space+Grotesk:wght@400;500;700', 'Space+Mono:wght@400;700']
  };

  function parseTheme(search) {
    const m = String(search || '').match(/[?&]theme=([a-z0-9-]+)/i);
    const id = m ? m[1].toLowerCase() : '';
    return Object.prototype.hasOwnProperty.call(THEMES, id) ? id : null;
  }

  function fontHref(id) {
    const fams = THEMES[id] || [];
    return fams.length ? GF.replace('family=', '') + fams.map((f) => 'family=' + f).join('&') : null;
  }

  function applyFromLocation(win) {
    const id = parseTheme(win.location && win.location.search);
    if (!id) return null;
    const doc = win.document;
    doc.documentElement.setAttribute('data-theme', id);
    const href = fontHref(id);
    if (href && doc.head) {
      const link = doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      doc.head.appendChild(link);
    }
    return id;
  }

  return { THEMES, parseTheme, fontHref, applyFromLocation };
});
