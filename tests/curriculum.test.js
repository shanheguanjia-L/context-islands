'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const schema = require('../src/data/schema.js');
const catalog = require('../src/data/catalog.js');

test('題庫包含 5 大戰區共 15 張 L0→L4 工單且編號連續不重複', () => {
  assert.equal(catalog.SECTORS.length, 5);
  assert.equal(catalog.TICKETS.length, 15);

  const ids = new Set();
  catalog.TICKETS.forEach((ticket, idx) => {
    assert.equal(ticket.order, idx + 1, `${ticket.id} 的 order 應為 ${idx + 1}`);
    assert.ok(!ids.has(ticket.id), `工單編號重複：${ticket.id}`);
    ids.add(ticket.id);
  });

  for (const sector of catalog.SECTORS) {
    const list = catalog.getTicketsBySector(sector.id);
    assert.equal(list.length, 3, `戰區 ${sector.id} 應有 3 張工單`);
  }
});

test('每一張工單皆通過 Schema 完整性體檢（含白話速讀、行號範圍與官方連結）', () => {
  for (const ticket of catalog.TICKETS) {
    const errors = schema.validateTicket(ticket);
    assert.deepEqual(errors, [], `工單 ${ticket.id} 驗證失敗：${errors.join('; ')}`);
  }
});

test('五個能力維度皆至少被 5 張工單涵蓋', () => {
  for (const dim of catalog.DIMENSIONS) {
    const count = catalog.TICKETS.filter((t) => t.dimensions.includes(dim.id)).length;
    assert.ok(count >= 5, `能力維度 ${dim.id} 涵蓋工單過少：${count}`);
  }
});

test('題庫脫敏檢查：僅使用虛構企業與安全網域', () => {
  const serialized = JSON.stringify(catalog.TICKETS);
  const emails = serialized.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [];
  for (const email of emails) {
    const isSafe =
      email.endsWith('.example') ||
      email.endsWith('@starisle-ops-prod.iam.gserviceaccount.com');
    assert.ok(isSafe, `發現未脫敏的 Email 網域：${email}`);
  }
});
