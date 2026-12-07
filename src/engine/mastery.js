(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const schemaMod = require('../data/schema.js');
    module.exports = factory(schemaMod);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (schemaMod) {
  'use strict';

  const GRADE_SCORE = { S: 100, A: 85, B: 70 };

  function computeMastery(state, allTickets) {
    const dimensions = schemaMod.DIMENSIONS.map((dim) => {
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

    let readinessLabel = 'L0 啟航新手（從零開始）';
    if (clearedTotal >= allTickets.length && overallScore >= 90) {
      readinessLabel = 'L4 雲端與代理架構師（全階完訓）';
    } else if (clearedTotal >= 12) {
      readinessLabel = 'L3→L4 準雲端 AI 工程師';
    } else if (clearedTotal >= 9) {
      readinessLabel = 'L3 系統整合與安全值班師';
    } else if (clearedTotal >= 6) {
      readinessLabel = 'L2 代理規格與脈絡工程師';
    } else if (clearedTotal >= 3) {
      readinessLabel = 'L1 實務上手（已完成零基礎訓練營）';
    }

    return {
      dimensions,
      overallScore,
      clearedTotal,
      ticketTotal: allTickets.length,
      weakestDimension: weakestDim,
      recommendedTicket,
      readinessLabel
    };
  }

  return {
    computeMastery
  };
});
