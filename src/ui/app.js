(function (root) {
  'use strict';

  function boot() {
    const ops = root.CloudAgentOps;
    if (!ops) return;

    const hudRoot = document.getElementById('hud-root');
    const toastRoot = document.getElementById('toast-root');
    const mainRoot = document.getElementById('main-root');
    const modalRoot = document.getElementById('modal-root');

    let lang = ops.detectInitialLang();
    let localizedCatalog = ops.getLocalizedCatalog(lang);

    const loaded = ops.loadState();
    let state = loaded.state;
    let toastMessage = loaded.recovered
      ? { text: ops.t(lang, 'toastRecovered'), warn: true }
      : null;

    let draft = createEmptyDraft();

    function applyDocumentLangMeta() {
      const info = ops.LANGUAGES.find((l) => l.id === lang) || ops.LANGUAGES[0];
      document.documentElement.lang = info.htmlLang;
      document.title = ops.t(lang, 'docTitle');
    }

    function createEmptyDraft(session) {
      return {
        selectedLines: session ? [...(session.selectedLines || [])] : [],
        selectedOptionId: session ? session.selectedOptionId : null,
        slotAssignments: session ? { ...(session.slotAssignments || {}) } : {},
        activeSlotId: null,
        selectedBoundaryId: session ? session.selectedBoundaryId : null,
        predictionReason: session ? session.predictionReason || '' : '',
        selectedInterviewId: session ? session.selectedInterviewId : null
      };
    }

    function showToast(text, warn) {
      toastMessage = { text, warn: Boolean(warn) };
      renderToast();
    }

    function clearToast() {
      toastMessage = null;
      renderToast();
    }

    function renderToast() {
      ops.clearNode(toastRoot);
      if (!toastMessage) return;
      toastRoot.appendChild(
        ops.el(
          'div',
          { className: `toast${toastMessage.warn ? ' warn' : ''}` },
          ops.el('span', null, toastMessage.text),
          ops.el(
            'button',
            {
              type: 'button',
              className: 'btn btn-ghost btn-sm',
              onClick: clearToast
            },
            ops.t(lang, 'btnClose')
          )
        )
      );
    }

    function commitState(nextState) {
      state = nextState;
      ops.saveState(state);
      render();
    }

    function getActiveTicket() {
      return state.activeTicketId ? localizedCatalog.getTicketById(state.activeTicketId) : null;
    }

    const handlers = {
      onChangeLang(nextLang) {
        lang = ops.saveLang(nextLang);
        localizedCatalog = ops.getLocalizedCatalog(lang);
        applyDocumentLangMeta();
        if (typeof window !== 'undefined' && window.location && /^https?:$/.test(window.location.protocol)) {
          try {
            const url = new URL(window.location.href);
            url.searchParams.set('lang', lang);
            window.history.replaceState(null, '', url.toString());
          } catch (_err) {
            // ignore history errors
          }
        }
        clearToast();
        render();
      },

      onNavigate(view) {
        clearToast();
        commitState(ops.navigateView(state, view));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },

      onToggleMode(mode) {
        commitState(ops.setMode(state, mode));
        showToast(ops.t(lang, mode === 'free' ? 'toastFreeMode' : 'toastDutyMode'), false);
      },

      onStartAdvancedTrack() {
        commitState(ops.setMode(state, 'free'));
        showToast(ops.t(lang, 'toastAdvTrack'), false);
      },

      onOpenTicket(ticketId) {
        const ticket = localizedCatalog.getTicketById(ticketId);
        if (!ticket) return;
        const next = ops.openTicket(state, ticket, localizedCatalog.TICKETS);
        if (next === state && state.activeView !== 'incident') {
          showToast(ops.t(lang, 'toastLocked'), true);
          return;
        }
        const session = next.sessions[ticket.id];
        draft = createEmptyDraft(session);
        if (ticket.guardrails.slots.length > 0) {
          draft.activeSlotId = ticket.guardrails.slots[0].id;
        }
        clearToast();
        commitState(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },

      onToggleCodeLine(lineNum) {
        const set = new Set(draft.selectedLines);
        if (set.has(lineNum)) set.delete(lineNum);
        else set.add(lineNum);
        draft.selectedLines = Array.from(set).sort((a, b) => a - b);
        render();
      },

      onSelectTriageOption(optionId) {
        draft.selectedOptionId = optionId;
        render();
      },

      onRequestHint() {
        const ticket = getActiveTicket();
        if (!ticket) return;
        const res = ops.requestTriageHint(state, ticket, lang);
        showToast(ops.t(lang, 'toastHint', { hint: res.hintText }), false);
        commitState(res.state);
      },

      onSubmitTriage() {
        const ticket = getActiveTicket();
        if (!ticket) return;
        const res = ops.evaluateTriage(state, ticket, draft.selectedLines, draft.selectedOptionId, lang);
        if (res.validationError) {
          showToast(res.validationError, true);
          return;
        }
        clearToast();
        if (res.ok && ticket.guardrails.slots.length > 0) {
          draft.activeSlotId = ticket.guardrails.slots[0].id;
        }
        commitState(res.state);
      },

      onClickSlot(slotId) {
        if (draft.slotAssignments[slotId]) {
          delete draft.slotAssignments[slotId];
        }
        draft.activeSlotId = slotId;
        render();
      },

      onPickGuardrailCard(cardId) {
        const ticket = getActiveTicket();
        if (!ticket) return;
        let targetSlot = draft.activeSlotId;
        if (!targetSlot || draft.slotAssignments[targetSlot]) {
          const emptySlot = ticket.guardrails.slots.find((s) => !draft.slotAssignments[s.id]);
          targetSlot = emptySlot ? emptySlot.id : ticket.guardrails.slots[0].id;
        }
        draft.slotAssignments[targetSlot] = cardId;
        const nextEmpty = ticket.guardrails.slots.find((s) => !draft.slotAssignments[s.id]);
        draft.activeSlotId = nextEmpty ? nextEmpty.id : null;
        render();
      },

      onClearSlots() {
        const ticket = getActiveTicket();
        draft.slotAssignments = {};
        draft.activeSlotId = ticket && ticket.guardrails.slots[0] ? ticket.guardrails.slots[0].id : null;
        render();
      },

      onSubmitGuardrails() {
        const ticket = getActiveTicket();
        if (!ticket) return;
        const res = ops.evaluateGuardrails(state, ticket, draft.slotAssignments, lang);
        if (res.validationError) {
          showToast(res.validationError, true);
          return;
        }
        clearToast();
        commitState(res.state);
      },

      onSelectBoundaryOption(optionId) {
        draft.selectedBoundaryId = optionId;
        render();
      },

      onUpdateReasonDraft(text) {
        draft.predictionReason = text;
      },

      onSubmitPrediction() {
        const ticket = getActiveTicket();
        if (!ticket) return;
        const res = ops.evaluatePrediction(state, ticket, draft.selectedBoundaryId, draft.predictionReason, lang);
        if (res.validationError) {
          showToast(res.validationError, true);
          return;
        }
        clearToast();
        commitState(res.state);
      },

      onSelectInterviewOption(optionId) {
        draft.selectedInterviewId = optionId;
        render();
      },

      onSubmitInterview() {
        const ticket = getActiveTicket();
        if (!ticket) return;
        const res = ops.evaluateInterview(state, ticket, draft.selectedInterviewId, lang);
        if (res.validationError) {
          showToast(res.validationError, true);
          return;
        }
        clearToast();
        commitState(res.state);
      },

      onRecoverOutage() {
        const ticket = getActiveTicket();
        if (!ticket) return;
        const next = ops.recoverFromOutage(state, ticket, lang);
        draft = createEmptyDraft(next.sessions[ticket.id]);
        clearToast();
        commitState(next);
      },

      onExport() {
        const json = ops.exportStateJson(state);
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `context-islands-v2-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast(ops.t(lang, 'toastExported'), false);
      },

      onImportFile(file) {
        const reader = new FileReader();
        reader.onload = () => {
          const res = ops.parseImportedJson(String(reader.result || ''), lang);
          if (!res.ok) {
            showToast(res.error, true);
            return;
          }
          commitState(res.state);
          showToast(ops.t(lang, 'toastImported'), false);
        };
        reader.onerror = () => {
          showToast(ops.t(lang, 'toastReadFail'), true);
        };
        reader.readAsText(file);
      },

      onResetAll() {
        if (!window.confirm(ops.t(lang, 'confirmReset'))) {
          return;
        }
        draft = createEmptyDraft();
        commitState(ops.resetAllProgress());
        showToast(ops.t(lang, 'toastReset'), false);
      }
    };

    function render() {
      const mastery = ops.computeMastery(state, localizedCatalog.TICKETS, localizedCatalog.DIMENSIONS, lang);
      ops.renderHud(hudRoot, state, localizedCatalog.TICKETS.length, lang, handlers);
      renderToast();

      if (state.activeView === 'incident') {
        const ticket = getActiveTicket();
        if (ticket) {
          const session = state.sessions[ticket.id] || ops.createEmptySession(ticket.id, state.metrics);
          ops.renderIncidentView(mainRoot, state, ticket, session, draft, localizedCatalog, lang, handlers);
        } else {
          ops.renderBoardView(mainRoot, state, mastery, localizedCatalog, lang, handlers);
        }
      } else if (state.activeView === 'blueprints') {
        ops.renderBlueprintsView(mainRoot, state, localizedCatalog, lang, handlers);
      } else {
        ops.renderBoardView(mainRoot, state, mastery, localizedCatalog, lang, handlers);
      }

      ops.renderOutageModal(modalRoot, state.outage, lang, handlers);
    }

    applyDocumentLangMeta();
    render();
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', boot);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
