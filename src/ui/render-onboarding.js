(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./dom.js'),
      require('../i18n/index.js'),
      require('../engine/recommender.js')
    );
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom, i18n, recommenderMod) {
  'use strict';

  function renderOnboardingCompass(draftProfile, previewPlan, lang, handlers) {
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const questions = recommenderMod.ONBOARDING_QUESTIONS || [];
    const primary = previewPlan && previewPlan.primaryStep ? previewPlan.primaryStep : null;

    return dom.el(
      'section',
      { className: 'card onboarding-card', 'aria-label': tr('obTitle') },
      dom.el(
        'div',
        { className: 'onboarding-head' },
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'hero-kicker' }, tr('obKicker')),
          dom.el('h2', { className: 'onboarding-title' }, tr('obTitle')),
          dom.el('p', { className: 'onboarding-desc' }, tr('obDesc'))
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            onClick: () => handlers.onDismissOnboarding()
          },
          tr('obSkipBtn')
        )
      ),
      dom.el(
        'div',
        { className: 'onboarding-questions' },
        questions.map((q) =>
          dom.el(
            'div',
            { className: 'ob-q-block' },
            dom.el('div', { className: 'ob-q-title' }, tr(q.titleKey)),
            dom.el(
              'div',
              { className: `ob-options ob-cols-${q.options.length}` },
              q.options.map((opt) => {
                const selected = String(draftProfile[q.id]) === String(opt.id);
                return dom.el(
                  'button',
                  {
                    type: 'button',
                    className: `ob-option${selected ? ' selected' : ''}`,
                    'aria-pressed': selected ? 'true' : 'false',
                    onClick: () => handlers.onSelectOnboardingOption(q.id, opt.id)
                  },
                  dom.el(
                    'div',
                    { className: 'ob-option-top' },
                    dom.el('span', { className: 'ob-option-icon' }, opt.icon),
                    dom.el('span', { className: 'ob-option-label' }, tr(opt.labelKey))
                  ),
                  dom.el('div', { className: 'ob-option-desc' }, tr(opt.descKey))
                );
              })
            )
          )
        )
      ),
      dom.el(
        'div',
        { className: 'onboarding-footer' },
        primary
          ? dom.el(
              'div',
              { className: 'ob-preview-strip' },
              dom.el('span', { className: 'ob-preview-tag' }, tr('obPreviewLabel')),
              dom.el('strong', null, `${primary.id} · ${primary.title}`),
              dom.el('span', { className: 'ob-preview-reason' }, `(${tr(primary.reasonKey)})`)
            )
          : null,
        dom.el(
          'div',
          { className: 'ob-footer-actions' },
          dom.el(
            'button',
            {
              type: 'button',
              className: 'btn btn-primary',
              onClick: () => handlers.onSubmitOnboarding()
            },
            tr('obSubmitBtn')
          )
        )
      )
    );
  }

  function renderPersonalizedPlanCard(plan, lang, handlers) {
    const tr = (key, vars) => i18n.t(lang, key, vars);
    if (!plan) return null;

    const primary = plan.primaryStep;
    const isTicket = primary && primary.kind === 'ticket';

    return dom.el(
      'section',
      { className: 'card plan-card', 'aria-label': tr(plan.personaBadgeKey) },
      dom.el(
        'div',
        { className: 'plan-head' },
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'hero-kicker' }, tr('recKicker')),
          dom.el(
            'div',
            { className: 'plan-title-row' },
            dom.el('h2', { className: 'plan-title' }, tr(plan.personaBadgeKey)),
            dom.el(
              'span',
              { className: 'meta-pill auto' },
              tr('recProgressPill', { done: plan.curatedDone, total: plan.curatedTotal })
            )
          ),
          dom.el('p', { className: 'plan-summary' }, tr(plan.summaryKey))
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            onClick: () => handlers.onOpenOnboarding()
          },
          tr('obRetakeBtn')
        )
      ),
      plan.allCuratedCleared
        ? dom.el('div', { className: 'plan-cleared-banner' }, tr('recAllClearedMsg'))
        : null,
      primary
        ? dom.el(
            'div',
            { className: 'plan-primary-box' },
            dom.el(
              'div',
              { className: 'plan-primary-info' },
              dom.el(
                'div',
                { className: 'plan-badges-row' },
                dom.el('span', { className: 'plan-now-badge' }, tr('recStepNowBadge')),
                dom.el('span', { className: 'plan-kind-badge' }, isTicket ? tr('recKindTicket') : tr('recKindModule')),
                dom.el('span', { className: 'plan-meta-id' }, `${primary.id} · ${tr('modMin', { min: primary.estimatedMinutes })}`)
              ),
              dom.el('div', { className: 'plan-primary-title' }, primary.title),
              dom.el('div', { className: 'plan-primary-reason' }, tr(primary.reasonKey))
            ),
            dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary plan-cta-btn',
                onClick: () => handlers.onLaunchRecommendedStep(primary)
              },
              isTicket ? tr('recStartTicketBtn') : tr('recStartModuleBtn')
            )
          )
        : null,
      plan.nextSteps && plan.nextSteps.length > 0
        ? dom.el(
            'div',
            { className: 'plan-queue' },
            dom.el('div', { className: 'plan-sub-label' }, tr('recNextQueueTitle')),
            dom.el(
              'div',
              { className: 'plan-queue-grid' },
              plan.nextSteps.map((step, idx) =>
                dom.el(
                  'button',
                  {
                    type: 'button',
                    className: 'plan-queue-item',
                    onClick: () => handlers.onLaunchRecommendedStep(step)
                  },
                  dom.el(
                    'div',
                    { className: 'plan-queue-top' },
                    dom.el('span', { className: 'plan-step-num' }, `#${idx + 2}`),
                    dom.el('span', { className: 'plan-meta-id' }, step.id),
                    dom.el('span', { className: 'plan-queue-kind' }, step.kind === 'ticket' ? tr('recKindTicket') : tr('recKindModule'))
                  ),
                  dom.el('div', { className: 'plan-queue-title' }, step.title),
                  dom.el('div', { className: 'plan-queue-reason' }, tr(step.reasonKey))
                )
              )
            )
          )
        : null,
      plan.justInTimeCapsules && plan.justInTimeCapsules.length > 0
        ? dom.el(
            'div',
            { className: 'plan-jit-strip' },
            dom.el('div', { className: 'plan-sub-label' }, tr('recJitTitle')),
            dom.el(
              'div',
              { className: 'plan-jit-pills' },
              plan.justInTimeCapsules.map((cap) =>
                dom.el(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-ghost btn-sm plan-jit-btn',
                    onClick: () => handlers.onLaunchRecommendedStep(cap)
                  },
                  `⚡ ${cap.id} · ${cap.title}`
                )
              )
            )
          )
        : null
    );
  }

  function renderJustInTimeIncidentCard(ticket, session, jitModules, lang, handlers) {
    if (!ticket || !Array.isArray(jitModules) || jitModules.length === 0) return null;
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const isStuck = Boolean(session && session.mistakes > 0);

    return dom.el(
      'section',
      { className: `jit-incident-card${isStuck ? ' stuck' : ''}` },
      dom.el('div', { className: 'hero-kicker' }, tr('jitIncidentKicker')),
      dom.el(
        'div',
        { className: 'jit-incident-title' },
        isStuck ? tr('jitIncidentStuckTitle') : tr('jitIncidentTitle')
      ),
      dom.el(
        'div',
        { className: 'jit-incident-list' },
        jitModules.map((mod) =>
          dom.el(
            'div',
            { className: 'jit-incident-row' },
            dom.el(
              'div',
              null,
              dom.el('strong', null, `${mod.id} · ${mod.title}`),
              dom.el('div', { className: 'jit-incident-fp' }, mod.firstPrinciple)
            ),
            dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-ghost btn-sm',
                onClick: () => handlers.onOpenModule(mod.id)
              },
              tr('jitOpenLessonBtn')
            )
          )
        )
      )
    );
  }

  return {
    renderOnboardingCompass,
    renderPersonalizedPlanCard,
    renderJustInTimeIncidentCard
  };
});
