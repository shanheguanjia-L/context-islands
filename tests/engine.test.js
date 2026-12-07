'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const catalog = require('../src/data/catalog.js');
const stateMod = require('../src/engine/state.js');
const evaluator = require('../src/engine/evaluator.js');
const masteryMod = require('../src/engine/mastery.js');

function solveTicketPerfectly(state, ticket) {
  let s = stateMod.openTicket(state, ticket, catalog.TICKETS);

  const correctTriage = ticket.triage.options.find((o) => o.correct);
  const r1 = evaluator.evaluateTriage(s, ticket, ticket.triage.buggyLines, correctTriage.id);
  assert.equal(r1.ok, true, `${ticket.id} triage 應通過`);
  s = r1.state;

  const assignments = {};
  for (const slot of ticket.guardrails.slots) {
    assignments[slot.id] = slot.acceptCardId;
  }
  const r2 = evaluator.evaluateGuardrails(s, ticket, assignments);
  assert.equal(r2.ok, true, `${ticket.id} guardrails 應通過`);
  s = r2.state;

  const correctBoundary = ticket.defense.boundaryOptions.find((o) => o.correct);
  const r3 = evaluator.evaluatePrediction(
    s,
    ticket,
    correctBoundary.id,
    '因為在這個邊界條件下原本的護欄沒有涵蓋到，必須先驗證並補強。'
  );
  assert.equal(r3.ok, true, `${ticket.id} prediction 應通過`);
  s = r3.state;

  const correctInterview = ticket.defense.interview.options.find((o) => o.correct);
  const r4 = evaluator.evaluateInterview(s, ticket, correctInterview.id);
  assert.equal(r4.ok, true, `${ticket.id} interview 應通過`);
  return { state: r4.state, grade: r4.grade };
}

test('值班模式預設從零基礎第 1 關 OPS-001 開始，自由演練模式解鎖全部 15 關', () => {
  const initial = stateMod.createInitialState();
  assert.equal(catalog.TICKETS[0].id, 'OPS-001');
  assert.equal(stateMod.isTicketUnlocked(initial, catalog.TICKETS[0], catalog.TICKETS), true);
  assert.equal(stateMod.isTicketUnlocked(initial, catalog.TICKETS[1], catalog.TICKETS), false);

  const freeState = stateMod.setMode(initial, 'free');
  for (const t of catalog.TICKETS) {
    assert.equal(stateMod.isTicketUnlocked(freeState, t, catalog.TICKETS), true);
  }
});

test('零失誤完整通關 OPS-001 應獲得 S 評級並解鎖 OPS-002 與更新能力雷達', () => {
  const initial = stateMod.createInitialState();
  const ticket1 = catalog.getTicketById('OPS-001');
  const ticket2 = catalog.getTicketById('OPS-002');

  const { state: done, grade } = solveTicketPerfectly(initial, ticket1);
  assert.equal(grade, 'S');
  assert.equal(done.completed['OPS-001'].bestGrade, 'S');
  assert.equal(stateMod.isTicketUnlocked(done, ticket2, catalog.TICKETS), true);

  const mastery = masteryMod.computeMastery(done, catalog.TICKETS);
  assert.equal(mastery.clearedTotal, 1);
  assert.ok(mastery.overallScore > 0);
  assert.equal(mastery.recommendedTicket.id, 'OPS-002');
});

test('階段一答錯會扣血與累計失誤，且提示僅首次扣除 5% 預算', () => {
  const ticket = catalog.getTicketById('INC-102');
  let s = stateMod.setMode(stateMod.createInitialState(), 'free');
  s = stateMod.openTicket(s, ticket, catalog.TICKETS);

  const hint1 = evaluator.requestTriageHint(s, ticket);
  assert.equal(hint1.state.metrics.budget, 95);
  const hint2 = evaluator.requestTriageHint(hint1.state, ticket);
  assert.equal(hint2.state.metrics.budget, 95);
  s = hint2.state;

  const wrongOpt = ticket.triage.options.find((o) => !o.correct);
  const res = evaluator.evaluateTriage(s, ticket, [1], wrongOpt.id);
  assert.equal(res.ok, false);
  assert.equal(res.state.sessions[ticket.id].mistakes, 1);
  assert.ok(res.state.metrics.budget < 95);
});

test('階段三預測理由過短會被攔截且不扣分', () => {
  const ticket = catalog.getTicketById('OPS-001');
  let s = stateMod.openTicket(stateMod.createInitialState(), ticket, catalog.TICKETS);
  const correctBoundary = ticket.defense.boundaryOptions.find((o) => o.correct);

  const res = evaluator.evaluatePrediction(s, ticket, correctBoundary.id, '太短');
  assert.equal(res.ok, false);
  assert.ok(res.validationError);
  assert.deepEqual(res.state.metrics, s.metrics);
});

test('任一指標歸零觸發 P0 事故升級，回滾後恢復至至少 60% 且保留已通關紀錄', () => {
  const ticket1 = catalog.getTicketById('OPS-001');
  const ticket2 = catalog.getTicketById('INC-102');

  let { state: s } = solveTicketPerfectly(stateMod.createInitialState(), ticket1);
  s = stateMod.setMode(s, 'free');
  s = {
    ...s,
    metrics: { sla: 10, budget: 10, security: 100 }
  };
  s = stateMod.openTicket(s, ticket2, catalog.TICKETS);
  const wrongOpt = ticket2.triage.options.find((o) => !o.correct);
  const res = evaluator.evaluateTriage(s, ticket2, [1], wrongOpt.id);

  assert.equal(res.ok, false);
  assert.ok(res.state.outage !== null);
  assert.equal(res.state.metrics.budget, 0);

  const recovered = stateMod.recoverFromOutage(res.state, ticket2);
  assert.equal(recovered.outage, null);
  assert.ok(recovered.metrics.sla >= 60);
  assert.ok(recovered.metrics.budget >= 60);
  assert.ok(recovered.completed['OPS-001']);
});

test('從零基礎到 L4 全部 15 張工單皆可走完三階段並達 100% 戰力', () => {
  let s = stateMod.createInitialState();
  for (const ticket of catalog.TICKETS) {
    assert.equal(stateMod.isTicketUnlocked(s, ticket, catalog.TICKETS), true, `${ticket.id} 應已解鎖`);
    const res = solveTicketPerfectly(s, ticket);
    assert.equal(res.grade, 'S');
    s = res.state;
  }
  const mastery = masteryMod.computeMastery(s, catalog.TICKETS);
  assert.equal(mastery.clearedTotal, 15);
  assert.equal(mastery.overallScore, 100);
  assert.ok(mastery.readinessLabel.includes('L4'));
});
