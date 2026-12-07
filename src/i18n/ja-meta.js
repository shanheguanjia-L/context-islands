(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.I18N_PACKS = root.CloudAgentOps.I18N_PACKS || {};
    root.CloudAgentOps.I18N_PACKS.jaMeta = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return {
    dimensions: {
      codeReading: {
        label: '仕様・コード読解力',
        shortLabel: '読解力',
        description: '自然文の仕様書や YAML/JSON から Python・gcloud・SQL・Terraform まで行単位で欠陥を見抜く力'
      },
      contextControl: {
        label: 'コンテキスト＆トークン管理',
        shortLabel: '文脈管理',
        description: '明確な仕様設計・作業セットの最適化により、肥大化や文脈喪失を防ぐ力'
      },
      agentVerification: {
        label: 'エージェント設計と検証',
        shortLabel: '検証力',
        description: '多層検証ループ・MCP 境界・サンドボックス・ハルシネーション評価を設計する力'
      },
      gcpArchitecture: {
        label: 'GCP クラウド設計',
        shortLabel: 'GCP設計',
        description: 'Cloud Run・VPC/GKE・Terraform・BigQuery・Vertex AI の設計トレードオフを判断する力'
      },
      costSecurity: {
        label: 'コスト＆セキュリティ防壁',
        shortLabel: '安全性',
        description: '最小権限・予算上限・ドライラン・可観測性で本番システムの安全線を死守する力'
      }
    },
    sectors: {
      'sector-0': {
        levelRange: 'L0 → L1',
        title: '入門ブートキャンプ（コード不要）',
        subtitle: 'プログラミング未経験でも大丈夫：日本語プロンプトの添削、記憶喪失・ハルシネーション対策から初めての YAML 読解まで',
        sourceLabel: 'ゼロから入門 · Antigravity'
      },
      'sector-1': {
        levelRange: 'L1 → L2',
        title: 'エージェント仕様とコンテキスト統制',
        subtitle: 'Antigravity 基礎：明確な制約設計、トークン予算、/compact・/btw、安全なエージェントループ',
        sourceLabel: 'Antigravity Learn'
      },
      'sector-2': {
        levelRange: 'L2 → L3',
        title: '検証ガードレールとセキュリティ境界',
        subtitle: '過剰モック対策の多層検証、OS サンドボックスと Deny Rules、キーレス GCP IAM',
        sourceLabel: 'Antigravity + GCP IAM'
      },
      'sector-3': {
        levelRange: 'L3 → L4',
        title: 'GCP コンピュート・ネットワーク・IaC',
        subtitle: 'Cloud Run の並列数計算、VPC フローログ調査、Terraform の誤削除防止ガード',
        sourceLabel: 'GCP Docs + Learn'
      },
      'sector-4': {
        levelRange: 'L4 総仕上げ',
        title: 'オープンレイクハウス＆企業向けエージェント AI',
        subtitle: 'BigQuery コスト防壁、Vertex AI RAG の権限フィルタと評価、マルチクラウド構成の最終総点検',
        sourceLabel: 'GCP Architecture Center'
      }
    },
    sources: {
      'antigravity-learn': {
        title: 'Google Antigravity Learn',
        subtitle: 'プロンプト設計、コンテキスト＆トークン、エージェントループ、検証とガードレール',
        url: 'https://antigravity.google/docs/learn/'
      },
      'gcp-learn': {
        title: 'Google Cloud Learn',
        subtitle: 'Cloud Engineer / Architect / 生成 AI の学習パスと認定資格',
        url: 'https://cloud.google.com/learn'
      },
      'gcp-docs-zh': {
        title: 'Google Cloud 公式ドキュメント（日本語）',
        subtitle: 'IAM、Cloud Run、VPC、Terraform、BigQuery、Vertex AI、アーキテクチャセンター',
        url: 'https://docs.cloud.google.com/?hl=ja'
      }
    }
  };
});
