'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const schema = require('../src/data/schema.js');
const baseCatalog = require('../src/data/catalog.js');
const uiMod = require('../src/i18n/ui.js');
const i18n = require('../src/i18n/index.js');

const ALL_LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ja'];

test('四語系 UI 字典鍵值 100% 齊全且無遺漏', () => {
  const baseKeys = Object.keys(uiMod.UI_STRINGS['zh-Hant']).sort();
  for (const lang of ALL_LANGS) {
    const dict = uiMod.UI_STRINGS[lang];
    assert.ok(dict, `缺少語系字典：${lang}`);
    const keys = Object.keys(dict).sort();
    assert.deepEqual(keys, baseKeys, `語系 ${lang} 的 UI 鍵值與繁體中文基準不一致`);
    for (const key of baseKeys) {
      assert.ok(typeof dict[key] === 'string' && dict[key].trim().length > 0, `${lang}.${key} 不可為空`);
    }
  }
});

test('英文 UI 字串不含未翻譯的中文字符', () => {
  const cjk = /[\u4e00-\u9fff]/;
  for (const [key, val] of Object.entries(uiMod.UI_STRINGS.en)) {
    assert.equal(cjk.test(val), false, `英文 UI 殘留中文字元：en.${key} = ${val}`);
  }
});

test('四個語系的全部 15 張工單皆通過 Schema 驗證且行數、行號與選項 ID 100% 同步', () => {
  for (const lang of ALL_LANGS) {
    const cat = i18n.getLocalizedCatalog(lang);
    assert.equal(cat.SECTORS.length, 5, `${lang} 應有 5 個戰區`);
    assert.equal(cat.DIMENSIONS.length, 5, `${lang} 應有 5 個能力維度`);
    assert.equal(cat.TICKETS.length, 15, `${lang} 應有 15 張工單`);

    for (const baseTicket of baseCatalog.TICKETS) {
      const tk = cat.getTicketById(baseTicket.id);
      assert.ok(tk, `${lang} 缺少工單 ${baseTicket.id}`);

      const errors = schema.validateTicket(tk);
      assert.deepEqual(errors, [], `[${lang}][${tk.id}] Schema 錯誤：${errors.join('; ')}`);

      assert.equal(
        tk.triage.lines.length,
        baseTicket.triage.lines.length,
        `[${lang}][${tk.id}] 程式碼行數與基準不符`
      );
      assert.deepEqual(tk.triage.buggyLines, baseTicket.triage.buggyLines);

      if (lang !== 'zh-Hant') {
        assert.notEqual(tk.title, baseTicket.title, `[${lang}][${tk.id}] 標題尚未翻譯`);
        assert.notEqual(tk.primer.summary, baseTicket.primer.summary, `[${lang}][${tk.id}] primer 尚未翻譯`);
      }

      if (lang === 'en') {
        const cjk = /[\u4e00-\u9fff]/;
        const serialized = JSON.stringify(tk);
        assert.equal(cjk.test(serialized), false, `[en][${tk.id}] 發現未翻譯的 CJK 字元`);
      }
    }
  }
});

test('語系自動偵測優先順序：URL ?lang= > localStorage > navigator.language > 預設 zh-Hant', () => {
  const mem = new Map();
  const store = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };

  assert.equal(i18n.detectInitialLang(store, '?lang=ja', 'en-US'), 'ja');
  assert.equal(i18n.detectInitialLang(store, '?lang=en', 'zh-TW'), 'en');
  assert.equal(i18n.detectInitialLang(store, '', 'zh-CN'), 'zh-Hans');
  assert.equal(i18n.detectInitialLang(store, '', 'en-US'), 'en');
  assert.equal(i18n.detectInitialLang(store, '', 'ja-JP'), 'ja');

  i18n.saveLang('en', store);
  assert.equal(i18n.detectInitialLang(store, '', 'ja-JP'), 'en');
  assert.equal(i18n.detectInitialLang(store, '?lang=zh-Hant', 'en-US'), 'zh-Hant');
});
