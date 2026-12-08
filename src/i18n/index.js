(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const uiMod = require('./ui.js');
    const v3UiMod = require('./v3-ui.js');
    const catalogMod = require('../data/catalog.js');
    const tracksMod = require('../data/tracks.js');
    const radarMod = require('../data/radar-feed.js');
    const safeMod = require('../engine/safe-storage.js');
    module.exports = factory(uiMod, v3UiMod, catalogMod, tracksMod, radarMod, {}, safeMod.getSafeStorage);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    const api = factory(
      root.CloudAgentOps.I18N_UI,
      root.CloudAgentOps.I18N_V3_UI || {},
      root.CloudAgentOps,
      root.CloudAgentOps,
      root.CloudAgentOps,
      root.CloudAgentOps.I18N_PACKS || {},
      root.CloudAgentOps.getSafeStorage
    );
    Object.assign(root.CloudAgentOps, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (uiMod, v3UiMod, catalogMod, tracksMod, radarMod, browserPacks, getSafeStorage) {
  'use strict';

  const LANG_STORAGE_KEY = 'context_islands_lang_v2';
  const DEFAULT_LANG = 'en';
  const SUPPORTED_IDS = uiMod.LANGUAGES.map((l) => l.id);

  // 不直接讀瀏覽器的 localStorage 屬性：封鎖網站資料時光讀它就會丟錯、整頁空白
  function defaultStore() {
    if (typeof getSafeStorage === 'function') return getSafeStorage();
    return null;
  }

  function normalizeLang(raw) {
    if (!raw || typeof raw !== 'string') return DEFAULT_LANG;
    const lower = raw.trim().toLowerCase();
    if (lower === 'en' || lower.startsWith('en-')) return 'en';
    if (lower === 'zh-hant' || lower === 'zh-tw' || lower === 'zh-hk' || lower === 'tw') return 'zh-Hant';
    if (lower === 'zh-hans' || lower === 'zh-cn' || lower === 'zh-sg' || lower === 'cn') return 'zh-Hans';
    if (lower === 'ja' || lower === 'jp' || lower.startsWith('ja-')) return 'ja';
    return DEFAULT_LANG;
  }

  function hasExplicitLangPreference(storageLike, searchStr) {
    const qs = typeof searchStr === 'string'
      ? searchStr
      : typeof window !== 'undefined' && window.location
      ? window.location.search
      : '';
    if (qs && /[?&]lang=([^&]+)/i.test(qs)) return true;

    const store = storageLike || defaultStore();
    if (store) {
      try {
        const saved = store.getItem(LANG_STORAGE_KEY);
        if (saved && SUPPORTED_IDS.includes(saved)) return true;
      } catch (_err) {
        // ignore storage access errors
      }
    }
    return false;
  }

  function detectInitialLang(storageLike, searchStr) {
    const qs = typeof searchStr === 'string'
      ? searchStr
      : typeof window !== 'undefined' && window.location
      ? window.location.search
      : '';

    if (qs) {
      const m = qs.match(/[?&]lang=([^&]+)/i);
      if (m && m[1]) {
        return normalizeLang(decodeURIComponent(m[1]));
      }
    }

    const store = storageLike || defaultStore();
    if (store) {
      try {
        const saved = store.getItem(LANG_STORAGE_KEY);
        if (saved && SUPPORTED_IDS.includes(saved)) return saved;
      } catch (_err) {
        // ignore storage access errors
      }
    }

    return DEFAULT_LANG;
  }

  function saveLang(lang, storageLike) {
    const normalized = normalizeLang(lang);
    const store = storageLike || defaultStore();
    if (store) {
      try {
        store.setItem(LANG_STORAGE_KEY, normalized);
      } catch (_err) {
        // ignore
      }
    }
    return normalized;
  }

  function t(lang, key, vars) {
    const code = normalizeLang(lang);
    const v3Dict = v3UiMod[code] || {};
    const v3Fallback = v3UiMod[DEFAULT_LANG] || {};
    const baseDict = uiMod.UI_STRINGS[code] || uiMod.UI_STRINGS[DEFAULT_LANG];
    const baseFallback = uiMod.UI_STRINGS[DEFAULT_LANG];

    let text = v3Dict[key] !== undefined
      ? v3Dict[key]
      : baseDict[key] !== undefined
      ? baseDict[key]
      : v3Fallback[key] !== undefined
      ? v3Fallback[key]
      : baseFallback[key];

    if (text === undefined) return key;
    if (vars && typeof vars === 'object') {
      for (const [k, v] of Object.entries(vars)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  }

  function getPack(lang) {
    const code = normalizeLang(lang);
    if (code === 'zh-Hant') return null;

    if (typeof module === 'object' && module.exports) {
      if (code === 'zh-Hans') return require('./zh-hans-data.js');
      if (code === 'en') {
        const meta = require('./en-meta.js');
        const p1 = require('./en-s012.js');
        const p2 = require('./en-s34.js');
        return { ...meta, tickets: { ...p1, ...p2 } };
      }
      if (code === 'ja') {
        const meta = require('./ja-meta.js');
        const p1 = require('./ja-s012.js');
        const p2 = require('./ja-s34.js');
        return { ...meta, tickets: { ...p1, ...p2 } };
      }
    }

    if (code === 'zh-Hans') return browserPacks['zh-Hans'] || null;
    if (code === 'en') {
      const meta = browserPacks.enMeta;
      if (!meta) return null;
      return {
        ...meta,
        tickets: { ...(browserPacks.enS012 || {}), ...(browserPacks.enS34 || {}) }
      };
    }
    if (code === 'ja') {
      const meta = browserPacks.jaMeta;
      if (!meta) return null;
      return {
        ...meta,
        tickets: { ...(browserPacks.jaS012 || {}), ...(browserPacks.jaS34 || {}) }
      };
    }
    return null;
  }

  function getV3Pack(lang) {
    const code = normalizeLang(lang);
    if (code === 'zh-Hant') return null;

    if (typeof module === 'object' && module.exports) {
      if (code === 'zh-Hans') return require('./v3-zh-hans.js');
      if (code === 'en') {
        const cs = require('./v3-en-cs.js');
        const ai = require('./v3-en-ai.js');
        return { ...cs, modules: { ...(cs.modules || {}), ...(ai.modules || {}) } };
      }
      if (code === 'ja') {
        const cs = require('./v3-ja-cs.js');
        const ai = require('./v3-ja-ai.js');
        return { ...cs, modules: { ...(cs.modules || {}), ...(ai.modules || {}) } };
      }
    }

    if (code === 'zh-Hans') return browserPacks.v3ZhHans || null;
    if (code === 'en') {
      const cs = browserPacks.v3EnCs;
      const ai = browserPacks.v3EnAi;
      if (!cs && !ai) return null;
      return {
        ...(cs || {}),
        modules: { ...((cs && cs.modules) || {}), ...((ai && ai.modules) || {}) }
      };
    }
    if (code === 'ja') {
      const cs = browserPacks.v3JaCs;
      const ai = browserPacks.v3JaAi;
      if (!cs && !ai) return null;
      return {
        ...(cs || {}),
        modules: { ...((cs && cs.modules) || {}), ...((ai && ai.modules) || {}) }
      };
    }
    return null;
  }

  function mergeTicket(base, tr) {
    if (!tr) return base;
    const minReasonLength = tr.defense && tr.defense.minReasonLength !== undefined
      ? tr.defense.minReasonLength
      : base.defense.minReasonLength;

    return {
      ...base,
      level: tr.level || base.level,
      title: tr.title || base.title,
      subtitle: tr.subtitle || base.subtitle,
      serviceTags: tr.serviceTags || base.serviceTags,
      primer: tr.primer ? { ...base.primer, ...tr.primer } : base.primer,
      brief: tr.brief ? { ...base.brief, ...tr.brief } : base.brief,
      triage: tr.triage
        ? {
            ...base.triage,
            ...tr.triage,
            options: base.triage.options.map((opt) => {
              const tOpt = tr.triage.options && tr.triage.options[opt.id];
              return tOpt ? { ...opt, ...tOpt } : opt;
            })
          }
        : base.triage,
      guardrails: tr.guardrails
        ? {
            ...base.guardrails,
            ...tr.guardrails,
            slots: base.guardrails.slots.map((slot) => {
              const tSlot = tr.guardrails.slots && tr.guardrails.slots[slot.id];
              return tSlot ? { ...slot, label: tSlot } : slot;
            }),
            cards: base.guardrails.cards.map((card) => {
              const tCard = tr.guardrails.cards && tr.guardrails.cards[card.id];
              return tCard ? { ...card, ...tCard } : card;
            })
          }
        : base.guardrails,
      defense: tr.defense
        ? {
            ...base.defense,
            ...tr.defense,
            minReasonLength,
            boundaryOptions: base.defense.boundaryOptions.map((opt) => {
              const tOpt = tr.defense.boundaryOptions && tr.defense.boundaryOptions[opt.id];
              return tOpt ? { ...opt, ...tOpt } : opt;
            }),
            interview: tr.defense.interview
              ? {
                  ...base.defense.interview,
                  ...tr.defense.interview,
                  options: base.defense.interview.options.map((opt) => {
                    const tOpt = tr.defense.interview.options && tr.defense.interview.options[opt.id];
                    return tOpt ? { ...opt, ...tOpt } : opt;
                  })
                }
              : base.defense.interview
          }
        : base.defense,
      blueprint: tr.blueprint ? { ...base.blueprint, ...tr.blueprint } : base.blueprint
    };
  }

  function mergeModule(base, tr) {
    if (!tr) return base;
    return {
      ...base,
      trackName: tr.trackName || base.trackName,
      level: tr.level || base.level,
      era: tr.era || base.era,
      title: tr.title || base.title,
      subtitle: tr.subtitle || base.subtitle,
      firstPrinciple: tr.firstPrinciple || base.firstPrinciple,
      analogy: tr.analogy || base.analogy,
      coreQuestions: tr.coreQuestions || base.coreQuestions,
      drill: tr.drill
        ? {
            ...base.drill,
            ...tr.drill,
            options: base.drill.options.map((opt) => {
              const tOpt = tr.drill.options && tr.drill.options[opt.id];
              return tOpt ? { ...opt, ...tOpt } : opt;
            })
          }
        : base.drill,
      blueprint: tr.blueprint ? { ...base.blueprint, ...tr.blueprint } : base.blueprint,
      openResources: tr.openResources || base.openResources
    };
  }

  function getLocalizedCatalog(lang) {
    const code = normalizeLang(lang);
    const pack = getPack(code);
    if (!pack) {
      return {
        lang: 'zh-Hant',
        DIMENSIONS: catalogMod.DIMENSIONS,
        SECTORS: catalogMod.SECTORS,
        TICKETS: catalogMod.TICKETS,
        OFFICIAL_SOURCES: catalogMod.OFFICIAL_SOURCES,
        getTicketById: catalogMod.getTicketById,
        getTicketsBySector: catalogMod.getTicketsBySector
      };
    }

    const DIMENSIONS = catalogMod.DIMENSIONS.map((d) =>
      pack.dimensions && pack.dimensions[d.id] ? { ...d, ...pack.dimensions[d.id] } : d
    );
    const SECTORS = catalogMod.SECTORS.map((s) =>
      pack.sectors && pack.sectors[s.id] ? { ...s, ...pack.sectors[s.id] } : s
    );
    const OFFICIAL_SOURCES = catalogMod.OFFICIAL_SOURCES.map((s) =>
      pack.sources && pack.sources[s.id] ? { ...s, ...pack.sources[s.id] } : s
    );
    const TICKETS = catalogMod.TICKETS.map((ticket) =>
      mergeTicket(ticket, pack.tickets && pack.tickets[ticket.id])
    );
    const byId = Object.fromEntries(TICKETS.map((tk) => [tk.id, tk]));

    return {
      lang: code,
      DIMENSIONS,
      SECTORS,
      TICKETS,
      OFFICIAL_SOURCES,
      getTicketById(id) {
        return byId[id] || null;
      },
      getTicketsBySector(sectorId) {
        return TICKETS.filter((tk) => tk.sectorId === sectorId);
      }
    };
  }

  function getLocalizedTracks(lang) {
    const code = normalizeLang(lang);
    const pack = getV3Pack(code);
    if (!pack) {
      return {
        lang: 'zh-Hant',
        OCTALYSIS_DRIVES: tracksMod.OCTALYSIS_DRIVES,
        WORLDS: tracksMod.WORLDS,
        CS_MODULES: tracksMod.CS_MODULES,
        AI_MODULES: tracksMod.AI_MODULES,
        ALL_MODULES: tracksMod.ALL_MODULES,
        getModuleById: tracksMod.getModuleById,
        getModulesByWorld: tracksMod.getModulesByWorld
      };
    }

    const OCTALYSIS_DRIVES = tracksMod.OCTALYSIS_DRIVES.map((d) =>
      pack.octalysis && pack.octalysis[d.id] ? { ...d, ...pack.octalysis[d.id] } : d
    );
    const WORLDS = tracksMod.WORLDS.map((w) =>
      pack.worlds && pack.worlds[w.id] ? { ...w, ...pack.worlds[w.id] } : w
    );
    const CS_MODULES = tracksMod.CS_MODULES.map((m) =>
      mergeModule(m, pack.modules && pack.modules[m.id])
    );
    const AI_MODULES = tracksMod.AI_MODULES.map((m) =>
      mergeModule(m, pack.modules && pack.modules[m.id])
    );
    const ALL_MODULES = [...CS_MODULES, ...AI_MODULES];
    const byId = Object.fromEntries(ALL_MODULES.map((m) => [m.id, m]));

    return {
      lang: code,
      OCTALYSIS_DRIVES,
      WORLDS,
      CS_MODULES,
      AI_MODULES,
      ALL_MODULES,
      getModuleById(id) {
        return byId[id] || null;
      },
      getModulesByWorld(worldId) {
        return worldId === 'cs-core' ? CS_MODULES : AI_MODULES;
      }
    };
  }

  function getLocalizedRadar(lang) {
    const code = normalizeLang(lang);
    const pack = getV3Pack(code);
    if (!pack) {
      return {
        lang: 'zh-Hant',
        EVOLUTION_META: radarMod.EVOLUTION_META,
        RADAR_ITEMS: radarMod.RADAR_ITEMS
      };
    }

    const EVOLUTION_META = pack.evolutionMeta
      ? { ...radarMod.EVOLUTION_META, ...pack.evolutionMeta }
      : radarMod.EVOLUTION_META;
    const RADAR_ITEMS = radarMod.RADAR_ITEMS.map((item) => {
      const staticOverride = pack.radarItems && pack.radarItems[item.id];
      const inlineOverride = item.i18n && (item.i18n[code] || (code === 'en' ? item.i18n.en : null));
      const merged = staticOverride
        ? { ...item, ...staticOverride }
        : inlineOverride
        ? { ...item, ...inlineOverride }
        : { ...item };
      delete merged.i18n;
      return merged;
    });

    return {
      lang: code,
      EVOLUTION_META,
      RADAR_ITEMS
    };
  }

  return {
    LANGUAGES: uiMod.LANGUAGES,
    DEFAULT_LANG,
    LANG_STORAGE_KEY,
    normalizeLang,
    hasExplicitLangPreference,
    detectInitialLang,
    saveLang,
    t,
    getLocalizedCatalog,
    getLocalizedTracks,
    getLocalizedRadar
  };
});
