(function (root) {
  'use strict';

  function boot() {
    const ops = root.CloudAgentOps;
    if (!ops) return;

    const hudRoot = document.getElementById('hud-root');
    const toastRoot = document.getElementById('toast-root');
    const mainRoot = document.getElementById('main-root');
    const modalRoot = document.getElementById('modal-root');

    const loaded = ops.loadState();
    let state = loaded.state;
    let toastMessage = loaded.recovered
      ? { text: '偵測到舊版或損毀的本機存檔，已安全重設為初始值班狀態。', warn: true }
      : null;

    // Ephemeral draft input per active ticket (prevents losing selections before submit)
    let draft = createEmptyDraft();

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
            '關閉'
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
      return state.activeTicketId ? ops.getTicketById(state.activeTicketId) : null;
    }

    const handlers = {
      onNavigate(view) {
        clearToast();
        commitState(ops.navigateView(state, view));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },

      onToggleMode(mode) {
        commitState(ops.setMode(state, mode));
        showToast(mode === 'free' ? '已切換為「自由演練模式」：全 15 張 L0→L4 工單開放自由挑戰。' : '已切換為「值班循序模式」：從 L0 零基礎依序解鎖到 L4。', false);
      },

      onStartAdvancedTrack() {
        commitState(ops.setMode(state, 'free'));
        showToast('已開啟自由跳級模式！你可以直接從 S1 代理工程或 S3–S4 GCP 雲端架構開打，也能隨時回頭補 S0。', false);
      },

      onOpenTicket(ticketId) {
        const ticket = ops.getTicketById(ticketId);
        if (!ticket) return;
        const next = ops.openTicket(state, ticket, ops.TICKETS);
        if (next === state && state.activeView !== 'incident') {
          showToast('請先完成前一張工單，或切換至「自由演練模式」。', true);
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
        const res = ops.requestTriageHint(state, ticket);
        showToast(`靜態掃描提示：${res.hintText}`, false);
        commitState(res.state);
      },

      onSubmitTriage() {
        const ticket = getActiveTicket();
        if (!ticket) return;
        const res = ops.evaluateTriage(state, ticket, draft.selectedLines, draft.selectedOptionId);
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
        const res = ops.evaluateGuardrails(state, ticket, draft.slotAssignments);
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
        const res = ops.evaluatePrediction(state, ticket, draft.selectedBoundaryId, draft.predictionReason);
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
        const res = ops.evaluateInterview(state, ticket, draft.selectedInterviewId);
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
        const next = ops.recoverFromOutage(state, ticket);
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
        showToast('已匯出學習進度備份（JSON）。', false);
      },

      onImportFile(file) {
        const reader = new FileReader();
        reader.onload = () => {
          const res = ops.parseImportedJson(String(reader.result || ''));
          if (!res.ok) {
            showToast(res.error, true);
            return;
          }
          commitState(res.state);
          showToast('進度備份匯入成功！', false);
        };
        reader.onerror = () => {
          showToast('讀取檔案失敗，請再試一次。', true);
        };
        reader.readAsText(file);
      },

      onResetAll() {
        if (!window.confirm('確定要重設全部值班進度與已解鎖圖鑑嗎？（建議先按右上角「匯出備份」）')) {
          return;
        }
        draft = createEmptyDraft();
        commitState(ops.resetAllProgress());
        showToast('已重設全部進度，重新展開 L3→L4 值班挑戰。', false);
      }
    };

    function render() {
      const mastery = ops.computeMastery(state, ops.TICKETS);
      ops.renderHud(hudRoot, state, ops.TICKETS.length, handlers);
      renderToast();

      if (state.activeView === 'incident') {
        const ticket = getActiveTicket();
        if (ticket) {
          const session = state.sessions[ticket.id] || ops.createEmptySession(ticket.id, state.metrics);
          ops.renderIncidentView(mainRoot, state, ticket, session, draft, handlers);
        } else {
          ops.renderBoardView(mainRoot, state, mastery, handlers);
        }
      } else if (state.activeView === 'blueprints') {
        ops.renderBlueprintsView(mainRoot, state, handlers);
      } else {
        ops.renderBoardView(mainRoot, state, mastery, handlers);
      }

      ops.renderOutageModal(modalRoot, state.outage, handlers);
    }

    render();
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', boot);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
