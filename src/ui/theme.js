/*
 * 外觀主題
 * --------------------------------------------------------------
 * 正式主題 4 套：陽光群島（預設）、暖紙書房、戰情深夜、像素掌機。
 * 決定順序：網址 ?theme=<代號>（只套用、不存）> 本機存的選擇（經 safe-storage.js）> 預設陽光群島。
 * 在 <head> 同步執行，畫面出來前就套好，不會閃一下舊外觀。
 * 選了主題才去 Google Fonts 載入那套需要的字型；離線時退回系統字型。
 */
(function (root, factory) {
  const safeMod = typeof module === 'object' && module.exports
    ? require('../engine/safe-storage.js')
    : (root && root.CloudAgentOps) || {};
  const api = factory(safeMod.getSafeStorage);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && root.document) {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, {
      THEMES: api.THEMES,
      DEFAULT_THEME: api.DEFAULT_THEME,
      getTheme: () => api.currentTheme(root.document),
      setTheme: (id) => api.chooseTheme(root, id)
    });
    api.applyTheme(root.document, api.resolveTheme(root.location && root.location.search, api.safeStorage(root)));
  }
})(typeof window !== 'undefined' ? window : globalThis, function (getSafeStorage) {
  'use strict';

  const STORAGE_KEY = 'context_islands_theme_v1';
  const DEFAULT_THEME = 'sunny-archipelago';
  const GF = 'https://fonts.googleapis.com/css2?display=swap&';

  // labelKey 對應 src/i18n/ui.js 的翻譯鍵
  const THEMES = [
    { id: 'sunny-archipelago', labelKey: 'themeSunny', fonts: ['Nunito:wght@400;600;700;800'] },
    { id: 'warm-paper-study', labelKey: 'themePaper', fonts: ['Noto+Serif+TC:wght@400;600;700', 'IBM+Plex+Mono:wght@400;600'] },
    { id: 'tactical-night', labelKey: 'themeNight', fonts: [] },
    { id: 'cozy-pixel-rpg', labelKey: 'themePixel', fonts: ['Pixelify+Sans:wght@500;700', 'Silkscreen', 'VT323', 'DotGothic16'] }
  ];
  const IDS = THEMES.map((t) => t.id);

  function isTheme(id) {
    return typeof id === 'string' && IDS.includes(id);
  }

  function parseTheme(search) {
    const m = String(search || '').match(/[?&]theme=([a-z0-9-]+)/i);
    const id = m ? m[1].toLowerCase() : '';
    return isTheme(id) ? id : null;
  }

  // 隱私模式或封鎖網站資料時，連讀 win.localStorage 這個屬性都會丟錯；
  // 交給 safe-storage.js 的共用實例（失敗時改存記憶體，不丟錯）
  function safeStorage(win) {
    if (!win) return null;
    if (typeof getSafeStorage === 'function') return getSafeStorage(win);
    try {
      return win.localStorage || null;
    } catch (_err) {
      return null;
    }
  }

  function loadTheme(store) {
    if (!store) return null;
    try {
      const v = store.getItem(STORAGE_KEY);
      return isTheme(v) ? v : null;
    } catch (_err) {
      return null;
    }
  }

  function saveTheme(id, store) {
    if (!isTheme(id)) return false;
    if (!store) return false;
    try {
      return store.setItem(STORAGE_KEY, id) !== false;
    } catch (_err) {
      return false;
    }
  }

  function resolveTheme(search, store) {
    return parseTheme(search) || loadTheme(store) || DEFAULT_THEME;
  }

  function fontHref(id) {
    const t = THEMES.find((x) => x.id === id);
    if (!t || !t.fonts.length) return null;
    return GF + t.fonts.map((f) => 'family=' + f).join('&');
  }

  function applyTheme(doc, id) {
    const theme = isTheme(id) ? id : DEFAULT_THEME;
    doc.documentElement.setAttribute('data-theme', theme);
    const href = fontHref(theme);
    if (href && doc.head && !doc.querySelector(`link[data-theme-font="${theme}"]`)) {
      const link = doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.setAttribute('data-theme-font', theme);
      doc.head.appendChild(link);
    }
    return theme;
  }

  function currentTheme(doc) {
    const v = doc && doc.documentElement ? doc.documentElement.getAttribute('data-theme') : null;
    return isTheme(v) ? v : DEFAULT_THEME;
  }

  // 使用者在選單選主題：存起來、套用；網址上若有 ?theme= 就同步改掉，避免重新整理又被蓋回去
  function chooseTheme(win, id) {
    if (!isTheme(id)) return currentTheme(win.document);
    saveTheme(id, safeStorage(win));
    try {
      if (win.location && /[?&]theme=/.test(win.location.search) && win.history && /^https?:$/.test(win.location.protocol)) {
        const url = new URL(win.location.href);
        url.searchParams.set('theme', id);
        win.history.replaceState(null, '', url.toString());
      }
    } catch (_err) {
      // ignore history errors
    }
    return applyTheme(win.document, id);
  }

  return { STORAGE_KEY, DEFAULT_THEME, THEMES, isTheme, parseTheme, safeStorage, loadTheme, saveTheme, resolveTheme, fontHref, applyTheme, currentTheme, chooseTheme };
});
