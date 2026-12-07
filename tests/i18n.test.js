'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const schema = require('../src/data/schema.js');
const baseCatalog = require('../src/data/catalog.js');
const baseTracks = require('../src/data/tracks.js');
const baseRadar = require('../src/data/radar-feed.js');
const uiMod = require('../src/i18n/ui.js');
const v3UiMod = require('../src/i18n/v3-ui.js');
const i18n = require('../src/i18n/index.js');

const ALL_LANGS = ['en', 'zh-Hant', 'zh-Hans', 'ja'];
const CJK_RE = /[\u4e00-\u9fff]/;

test('Default language is English (en) and language selector lists English first', () => {
  assert.equal(i18n.DEFAULT_LANG, 'en');
  assert.equal(i18n.LANGUAGES[0].id, 'en');
});

test('All 4 languages have 100% key parity across base UI and v3 UI dictionaries', () => {
  const baseKeys = Object.keys(uiMod.UI_STRINGS.en).sort();
  const v3Keys = Object.keys(v3UiMod.en).sort();

  for (const lang of ALL_LANGS) {
    assert.deepEqual(Object.keys(uiMod.UI_STRINGS[lang]).sort(), baseKeys, `Missing base UI keys for ${lang}`);
    assert.deepEqual(Object.keys(v3UiMod[lang]).sort(), v3Keys, `Missing v3 UI keys for ${lang}`);
    for (const k of baseKeys) {
      assert.ok(uiMod.UI_STRINGS[lang][k].trim().length > 0, `Empty base UI key ${lang}.${k}`);
    }
    for (const k of v3Keys) {
      assert.ok(v3UiMod[lang][k].trim().length > 0, `Empty v3 UI key ${lang}.${k}`);
    }
  }
});

test('English UI dictionaries contain zero untranslated CJK characters', () => {
  for (const [k, v] of Object.entries(uiMod.UI_STRINGS.en)) {
    assert.equal(CJK_RE.test(v), false, `Untranslated CJK in ui.en.${k}: ${v}`);
  }
  for (const [k, v] of Object.entries(v3UiMod.en)) {
    assert.equal(CJK_RE.test(v), false, `Untranslated CJK in v3-ui.en.${k}: ${v}`);
  }
});

test('All 15 RPG missions pass schema validation with 100% line/ID parity across all 4 languages', () => {
  for (const lang of ALL_LANGS) {
    const cat = i18n.getLocalizedCatalog(lang);
    assert.equal(cat.SECTORS.length, 5);
    assert.equal(cat.DIMENSIONS.length, 5);
    assert.equal(cat.TICKETS.length, 15);

    for (const baseTicket of baseCatalog.TICKETS) {
      const tk = cat.getTicketById(baseTicket.id);
      assert.ok(tk, `${lang} missing ticket ${baseTicket.id}`);
      assert.deepEqual(schema.validateTicket(tk), [], `[${lang}][${tk.id}] schema error`);
      assert.equal(tk.triage.lines.length, baseTicket.triage.lines.length, `[${lang}][${tk.id}] line count mismatch`);
      assert.deepEqual(tk.triage.buggyLines, baseTicket.triage.buggyLines);

      if (lang !== 'zh-Hant') {
        assert.notEqual(tk.title, baseTicket.title, `[${lang}][${tk.id}] title not localized`);
      }
      if (lang === 'en') {
        assert.equal(CJK_RE.test(JSON.stringify(tk)), false, `[en][${tk.id}] contains CJK`);
      }
    }
  }
});

test('All 20 Dual-World lessons, 8 Octalysis drives, and 6 Radar items are localized across all 4 languages (zero CJK in English)', () => {
  for (const lang of ALL_LANGS) {
    const tracks = i18n.getLocalizedTracks(lang);
    const radar = i18n.getLocalizedRadar(lang);

    assert.equal(tracks.WORLDS.length, 2);
    assert.equal(tracks.OCTALYSIS_DRIVES.length, 8);
    assert.equal(tracks.CS_MODULES.length, baseTracks.CS_MODULES.length);
    assert.equal(tracks.AI_MODULES.length, baseTracks.AI_MODULES.length);
    assert.equal(radar.RADAR_ITEMS.length, baseRadar.RADAR_ITEMS.length);

    for (const baseMod of baseTracks.ALL_MODULES) {
      const mod = tracks.getModuleById(baseMod.id);
      assert.ok(mod, `${lang} missing module ${baseMod.id}`);
      assert.deepEqual(baseTracks.validateModule(mod), [], `[${lang}][${mod.id}] module schema error`);
      if (lang !== 'zh-Hant') {
        assert.notEqual(mod.title, baseMod.title, `[${lang}][${mod.id}] title not localized`);
      }
    }

    if (lang === 'en') {
      assert.equal(CJK_RE.test(JSON.stringify(tracks.WORLDS)), false, 'English WORLDS contains CJK');
      assert.equal(CJK_RE.test(JSON.stringify(tracks.OCTALYSIS_DRIVES)), false, 'English OCTALYSIS_DRIVES contains CJK');
      assert.equal(CJK_RE.test(JSON.stringify(tracks.ALL_MODULES)), false, 'English ALL_MODULES contains CJK');
      assert.equal(CJK_RE.test(JSON.stringify(radar.EVOLUTION_META)), false, 'English EVOLUTION_META contains CJK');
      assert.equal(CJK_RE.test(JSON.stringify(radar.RADAR_ITEMS)), false, 'English RADAR_ITEMS contains CJK');
    }
  }
});

test('Language detection priority: URL ?lang= > localStorage > English default', () => {
  const mem = new Map();
  const store = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };

  assert.equal(i18n.hasExplicitLangPreference(store, ''), false);
  assert.equal(i18n.detectInitialLang(store, ''), 'en');
  assert.equal(i18n.detectInitialLang(store, '?lang=ja'), 'ja');
  assert.equal(i18n.detectInitialLang(store, '?lang=zh-Hant'), 'zh-Hant');
  assert.equal(i18n.hasExplicitLangPreference(store, '?lang=ja'), true);

  i18n.saveLang('zh-Hans', store);
  assert.equal(i18n.hasExplicitLangPreference(store, ''), true);
  assert.equal(i18n.detectInitialLang(store, ''), 'zh-Hans');
  assert.equal(i18n.detectInitialLang(store, '?lang=en'), 'en');
});
