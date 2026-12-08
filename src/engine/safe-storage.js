/*
 * 安全的本機儲存（localStorage 包裝）
 * --------------------------------------------------------------
 * 部分無痕模式、Safari「封鎖所有 Cookie／網站資料」、iframe 第三方限制時，
 * 光是讀 window.localStorage 這個屬性就會丟 SecurityError；有些瀏覽器則是能讀、
 * 但 setItem 一律丟 QuotaExceededError。以前這些錯誤會一路丟到最上層，整頁空白。
 *
 * 這裡把所有讀寫統一包起來：
 *   - 任何一步失敗都不丟錯，改存在記憶體（Map），這次開著的分頁裡照常運作；
 *   - 只要有一次讀寫失敗，isPersistent() 就回 false，畫面據此提示「進度不會保存」。
 * 在 <head> 同步載入（比 theme.js 早），所以主題、語言、進度都用同一個實例。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else if (root) {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.createSafeStorage = api.createSafeStorage;
    root.CloudAgentOps.getSafeStorage = api.getSafeStorage;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PROBE_KEY = '__context_islands_probe__';
  const SHARED_KEY = '__contextIslandsSafeStorage';

  // getBackend：回傳真正 storage 的函式（存取本身可能丟錯），或直接給 storage 物件
  function createSafeStorage(getBackend) {
    const memory = new Map();
    let persistent = true;

    function backend() {
      try {
        const s = typeof getBackend === 'function' ? getBackend() : getBackend;
        return s && typeof s.getItem === 'function' && typeof s.setItem === 'function' ? s : null;
      } catch (_err) {
        return null;
      }
    }

    function getItem(key) {
      const k = String(key);
      if (memory.has(k)) return memory.get(k);
      const s = backend();
      if (!s) {
        persistent = false;
        return null;
      }
      try {
        const v = s.getItem(k);
        return v === undefined ? null : v;
      } catch (_err) {
        persistent = false;
        return null;
      }
    }

    // 回傳 true＝真的寫進瀏覽器；false＝只存在記憶體（關掉分頁就沒了）
    function setItem(key, value) {
      const k = String(key);
      const v = String(value);
      const s = backend();
      if (s) {
        try {
          s.setItem(k, v);
          memory.delete(k);
          return true;
        } catch (_err) {
          // 落到下面改存記憶體
        }
      }
      persistent = false;
      memory.set(k, v);
      return false;
    }

    function removeItem(key) {
      const k = String(key);
      memory.delete(k);
      const s = backend();
      if (!s || typeof s.removeItem !== 'function') return false;
      try {
        s.removeItem(k);
        return true;
      } catch (_err) {
        persistent = false;
        return false;
      }
    }

    // 開頁時試寫一次，抓出「讀得到但寫不進去」的瀏覽器
    function probe() {
      const s = backend();
      if (!s) {
        persistent = false;
        return false;
      }
      try {
        s.setItem(PROBE_KEY, '1');
        if (typeof s.removeItem === 'function') s.removeItem(PROBE_KEY);
        return persistent;
      } catch (_err) {
        persistent = false;
        return false;
      }
    }

    function isPersistent() {
      return persistent;
    }

    return { getItem, setItem, removeItem, probe, isPersistent };
  }

  // 同一個視窗共用一個實例（主題、語言、進度的記憶體備援才會互通）
  function getSafeStorage(win) {
    const w = win || (typeof window !== 'undefined' ? window : null);
    if (!w) return createSafeStorage(null);
    let shared = null;
    try {
      shared = w[SHARED_KEY] || null;
    } catch (_err) {
      shared = null;
    }
    if (shared) return shared;
    shared = createSafeStorage(() => w.localStorage);
    try {
      Object.defineProperty(w, SHARED_KEY, { value: shared, configurable: true, enumerable: false, writable: false });
    } catch (_err) {
      // 凍結的物件就不快取，每次給新的
    }
    return shared;
  }

  return { createSafeStorage, getSafeStorage };
});
