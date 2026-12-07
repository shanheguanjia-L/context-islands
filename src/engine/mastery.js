(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const schemaMod = require('../data/schema.js');
    const i18nMod = require('../i18n/index.js');
    module.exports = factory(schemaMod, i18nMod);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (schemaMod, i18nMod) {
  'use strict';

  const GRADE_SCORE = { S: 100, A: 85, B: 70 };

  function tr(lang, key) {
    return i18nMod && typeof i18nMod.t === 'function' ? i18nMod.t(lang || 'zh-Hant', key) : key;
  }

  function computeMastery(state, allTickets, localizedDims, lang) {
    const dimsSource = Array.isArray(localizedDims) && localizedDims.length > 0
      ? localizedDims
      : schemaMod.DIMENSIONS;

    const dimensions = dimsSource.map((dim) => {
      const relevant = allTickets.filter((t) => Array.isArray(t.dimensions) && t.dimensions.includes(dim.id));
      let totalScore = 0;
      let clearedCount = 0;

      for (const ticket of relevant) {
        const rec = state.completed && state.completed[ticket.id];
        if (rec) {
          clearedCount += 1;
          totalScore += GRADE_SCORE[rec.bestGrade || rec.grade] || 70;
        }
      }

      const maxScore = relevant.length * 100;
      const score = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

      return {
        ...dim,
        score,
        clearedCount,
        totalCount: relevant.length
      };
    });

    const clearedTotal = Object.keys(state.completed || {}).length;
    const overallScore = dimensions.length > 0
      ? Math.round(dimensions.reduce((acc, d) => acc + d.score, 0) / dimensions.length)
      : 0;

    const sortedDims = [...dimensions].sort((a, b) => a.score - b.score);
    const weakestDim = sortedDims[0] || null;

    let recommendedTicket = allTickets.find((t) => !(state.completed && state.completed[t.id])) || null;
    if (!recommendedTicket && weakestDim) {
      const weakCandidates = allTickets
        .filter((t) => t.dimensions.includes(weakestDim.id))
        .sort((a, b) => {
          const ga = GRADE_SCORE[(state.completed[a.id] && state.completed[a.id].bestGrade) || 'B'] || 0;
          const gb = GRADE_SCORE[(state.completed[b.id] && state.completed[b.id].bestGrade) || 'B'] || 0;
          return ga - gb;
        });
      recommendedTicket = weakCandidates[0] || allTickets[0] || null;
    }

    let readinessKey = 'readinessL0';
    if (clearedTotal >= allTickets.length && overallScore >= 90) {
      readinessKey = 'readinessL4';
    } else if (clearedTotal >= 12) {
      readinessKey = 'readinessL34';
    } else if (clearedTotal >= 9) {
      readinessKey = 'readinessL3';
    } else if (clearedTotal >= 6) {
      readinessKey = 'readinessL2';
    } else if (clearedTotal >= 3) {
      readinessKey = 'readinessL1';
    }

    return {
      dimensions,
      overallScore,
      clearedTotal,
      ticketTotal: allTickets.length,
      weakestDimension: weakestDim,
      recommendedTicket,
      readinessLabel: tr(lang, readinessKey)
    };
  }

  return {
    computeMastery
  };
});
