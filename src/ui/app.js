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
    let showLangBar = !ops.hasExplicitLangPreference();
    let localizedCatalog = ops.getLocalizedCatalog(lang);
    let localizedTracks = ops.getLocalizedTracks(lang);
    let localizedRadar = ops.getLocalizedRadar(lang);

    const loaded = ops.loadState();
    let state = loaded.state;
    // 瀏覽器封鎖網站資料時：頁面照常運作（進度存在記憶體），畫面上留一行提示
    const storagePersistent = typeof ops.isStoragePersistent === 'function' ? ops.isStoragePersistent() : true;
    let storageNotice = null;
    if (!storagePersistent && toastRoot && toastRoot.parentNode) {
      storageNotice = document.createElement('p');
      storageNotice.id = 'storage-notice';
      storageNotice.className = 'storage-notice';
      storageNotice.setAttribute('role', 'status');
      toastRoot.parentNode.insertBefore(storageNotice, toastRoot);
    }

    function renderStorageNotice() {
      if (storageNotice) storageNotice.textContent = ops.t(lang, 'storageBlocked');
    }
    let toastMessage = loaded.recovered
      ? { text: ops.t(lang, 'toastRecovered'), warn: true }
      : null;

    let draft = createEmptyDraft();
    let moduleDraft = { selectedOptionId: null, reflection: null, feedback: null };
    let sandboxState = ops.createInitialSandboxState();
    let activeRadarTopic = 'all';
    const initialProfile = ops.getProfileFromState(state);
    let onboardingOpen = ops.shouldShowOnboarding(state);
    let onboardingDraft = { ...initialProfile };
    const initialPomoMinutes = initialProfile.dailyMinutes === '25' ? 25 : 15;
    let pomodoro = {
      presetId: initialPomoMinutes === 25 ? 'classic' : 'quick',
      minutes: initialPomoMinutes,
      remainingSeconds: initialPomoMinutes * 60,
      running: false,
      timerId: null
    };

    function stopPomodoroTimer() {
      if (pomodoro.timerId) {
        clearInterval(pomodoro.timerId);
        pomodoro.timerId = null;
      }
      pomodoro.running = false;
    }

    function updateClockDom() {
      const el = document.getElementById('pomodoro-clock');
      if (el && typeof ops.formatClock === 'function') {
        el.textContent = ops.formatClock(pomodoro.remainingSeconds);
      }
    }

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
      get theme() {
        if (typeof ops.getTheme !== 'function') return null;
        return { THEMES: ops.THEMES, current: ops.getTheme() };
      },

      onChangeTheme(nextTheme) {
        if (typeof ops.setTheme === 'function') ops.setTheme(nextTheme);
        render();
      },

      onChangeLang(nextLang) {
        lang = ops.saveLang(nextLang);
        showLangBar = false;
        localizedCatalog = ops.getLocalizedCatalog(lang);
        localizedTracks = ops.getLocalizedTracks(lang);
        localizedRadar = ops.getLocalizedRadar(lang);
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

      onOpenOnboarding() {
        onboardingDraft = { ...ops.getProfileFromState(state) };
        onboardingOpen = true;
        if (state.activeView !== 'board') {
          commitState(ops.navigateView(state, 'board'));
        } else {
          render();
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },

      onSelectOnboardingOption(field, value) {
        onboardingDraft = { ...onboardingDraft, [field]: value };
        render();
      },

      onSubmitOnboarding() {
        const next = ops.saveOnboardingProfile(state, onboardingDraft);
        onboardingOpen = false;
        const targetPreset = onboardingDraft.dailyMinutes === '25' ? 'classic' : 'quick';
        const preset = ops.POMODORO_PRESETS.find((pr) => pr.id === targetPreset) || ops.POMODORO_PRESETS[0];
        if (!pomodoro.running) {
          pomodoro.presetId = preset.id;
          pomodoro.minutes = preset.minutes;
          pomodoro.remainingSeconds = preset.minutes * 60;
        }
        showToast(ops.t(lang, 'obToastSaved'), false);
        commitState(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },

      onDismissOnboarding() {
        onboardingOpen = false;
        commitState(ops.dismissOnboardingProfile(state));
      },

      onLaunchRecommendedStep(step) {
        if (!step) return;
        if (step.kind === 'module') {
          handlers.onOpenModule(step.id);
          return;
        }
        if (step.kind === 'ticket') {
          const ticket = localizedCatalog.getTicketById(step.id);
          if (!ticket) return;
          let workingState = state;
          if (!ops.isTicketUnlocked(workingState, ticket, localizedCatalog.TICKETS)) {
            workingState = ops.setMode(workingState, 'free');
          }
          const next = ops.openTicket(workingState, ticket, localizedCatalog.TICKETS);
          const session = next.sessions[ticket.id];
          draft = createEmptyDraft(session);
          if (ticket.guardrails.slots.length > 0) {
            draft.activeSlotId = ticket.guardrails.slots[0].id;
          }
          clearToast();
          commitState(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },

      onOpenModule(moduleId) {
        const mod = localizedTracks.getModuleById(moduleId);
        if (!mod) return;
        const p = ops.ensurePractice(state);
        const existing = p.completedModules[moduleId];
        moduleDraft = {
          selectedOptionId: null,
          reflection: existing ? existing.reflection || '' : '',
          feedback: null
        };
        clearToast();
        commitState(ops.openModule(state, moduleId));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },

      onSelectModuleOption(optionId) {
        moduleDraft.selectedOptionId = optionId;
        render();
      },

      onUpdateModuleReflection(text) {
        moduleDraft.reflection = text;
      },

      onSubmitModuleDrill(moduleId) {
        const mod = localizedTracks.getModuleById(moduleId);
        if (!mod) return;
        const res = ops.evaluateModuleDrill(state, mod, moduleDraft.selectedOptionId, moduleDraft.reflection, null, lang);
        if (res.error) {
          showToast(res.error, true);
          return;
        }
        moduleDraft.feedback = {
          ok: res.ok,
          explanation: res.explanation,
          wrongOptionId: res.wrongOptionId || null
        };
        if (res.ok) {
          showToast(ops.t(lang, 'toastModuleCleared', { id: mod.id }), false);
          commitState(res.state);
        } else {
          render();
        }
      },

      onFilterRadar(topicId) {
        activeRadarTopic = topicId || 'all';
        render();
      },

      onMarkRadarRead(radarId) {
        const next = ops.markRadarRead(state, radarId);
        if (next !== state) {
          commitState(next);
        }
      },

      onCompleteSpacedReview(moduleId) {
        const next = ops.completeSpacedReview(state, moduleId);
        if (next !== state) {
          showToast(ops.t(lang, 'toastReviewDone', { id: moduleId }), false);
          commitState(next);
        }
      },

      onSelectSandboxTab(tabId) {
        sandboxState.activeTab = tabId;
        render();
      },

      onToggleBinaryBit(bitIdx) {
        const nextBits = [...sandboxState.binaryBits];
        nextBits[bitIdx] = nextBits[bitIdx] ? 0 : 1;
        sandboxState.binaryBits = nextBits;
        render();
      },

      onNextBinaryTarget() {
        const current = sandboxState.binaryTarget;
        const candidates = [3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].filter((n) => n !== current);
        sandboxState.binaryTarget = candidates[Math.floor(Math.random() * candidates.length)] || 11;
        render();
      },

      onSelectRaceSize(sizeId) {
        sandboxState.raceSizeId = sizeId;
        render();
      },

      onToggleContextCard(cardId) {
        const set = new Set(sandboxState.contextSelected || []);
        if (set.has(cardId)) set.delete(cardId);
        else set.add(cardId);
        sandboxState.contextSelected = Array.from(set);
        render();
      },

      onCompactContextSandbox() {
        sandboxState.contextSelected = ['rules', 'spec'];
        showToast(ops.t(lang, 'toastCompacted'), false);
        render();
      },

      onSelectPomodoroPreset(presetId) {
        const preset = ops.POMODORO_PRESETS.find((pr) => pr.id === presetId) || ops.POMODORO_PRESETS[0];
        stopPomodoroTimer();
        pomodoro.presetId = preset.id;
        pomodoro.minutes = preset.minutes;
        pomodoro.remainingSeconds = preset.minutes * 60;
        render();
      },

      onTogglePomodoro() {
        if (pomodoro.running) {
          stopPomodoroTimer();
          render();
          return;
        }
        pomodoro.running = true;
        pomodoro.timerId = setInterval(() => {
          pomodoro.remainingSeconds = Math.max(0, pomodoro.remainingSeconds - 1);
          updateClockDom();
          if (pomodoro.remainingSeconds <= 0) {
            stopPomodoroTimer();
            const mins = pomodoro.minutes;
            pomodoro.remainingSeconds = mins * 60;
            const next = ops.recordPomodoro(state, mins);
            showToast(ops.t(lang, 'toastPomodoroDone', { min: mins }), false);
            commitState(next);
          }
        }, 1000);
        render();
      },

      onResetPomodoro() {
        stopPomodoroTimer();
        pomodoro.remainingSeconds = pomodoro.minutes * 60;
        render();
      },

      onCompletePomodoroNow() {
        stopPomodoroTimer();
        const mins = pomodoro.minutes;
        pomodoro.remainingSeconds = mins * 60;
        const next = ops.recordPomodoro(state, mins);
        showToast(ops.t(lang, 'toastPomodoroDone', { min: mins }), false);
        commitState(next);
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
        a.download = `context-islands-backup-${new Date().toISOString().slice(0, 10)}.json`;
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
        const resetState = ops.resetAllProgress();
        onboardingDraft = { ...ops.getProfileFromState(resetState) };
        onboardingOpen = true;
        commitState(resetState);
        showToast(ops.t(lang, 'toastReset'), false);
      }
    };

    function render() {
      const mastery = ops.computeMastery(state, localizedCatalog.TICKETS, localizedCatalog.DIMENSIONS, lang);
      const onboardingCtx = {
        open: onboardingOpen,
        draftProfile: onboardingDraft,
        localizedCatalog
      };
      ops.renderHud(hudRoot, state, localizedCatalog.TICKETS.length, lang, handlers);
      renderToast();
      renderStorageNotice();

      if (state.activeView === 'incident') {
        const ticket = getActiveTicket();
        if (ticket) {
          const session = state.sessions[ticket.id] || ops.createEmptySession(ticket.id, state.metrics);
          ops.renderIncidentView(mainRoot, state, ticket, session, draft, localizedCatalog, lang, handlers, localizedTracks);
        } else {
          ops.renderBoardView(mainRoot, state, mastery, localizedCatalog, lang, showLangBar, handlers);
        }
      } else if (state.activeView === 'rpg') {
        ops.renderBoardView(mainRoot, state, mastery, localizedCatalog, lang, showLangBar, handlers);
      } else if (state.activeView === 'cs') {
        ops.renderWorldView(mainRoot, state, 'cs-core', localizedTracks, lang, handlers);
      } else if (state.activeView === 'ai') {
        ops.renderWorldView(mainRoot, state, 'ai-frontier', localizedTracks, lang, handlers);
      } else if (state.activeView === 'module') {
        const mod = state.activeModuleId ? localizedTracks.getModuleById(state.activeModuleId) : null;
        if (mod) {
          ops.renderModuleView(mainRoot, state, mod, moduleDraft, sandboxState, localizedTracks, lang, handlers);
        } else {
          ops.renderHubView(mainRoot, state, mastery, pomodoro, sandboxState, localizedTracks, localizedRadar, lang, showLangBar, handlers, onboardingCtx);
        }
      } else if (state.activeView === 'radar') {
        ops.renderRadarView(mainRoot, state, activeRadarTopic, localizedRadar, lang, handlers);
      } else if (state.activeView === 'blueprints') {
        ops.renderBlueprintsView(mainRoot, state, localizedCatalog, lang, handlers);
      } else {
        ops.renderHubView(mainRoot, state, mastery, pomodoro, sandboxState, localizedTracks, localizedRadar, lang, showLangBar, handlers, onboardingCtx);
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
