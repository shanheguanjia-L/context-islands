(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.I18N_PACKS = root.CloudAgentOps.I18N_PACKS || {};
    root.CloudAgentOps.I18N_PACKS.enMeta = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return {
    dimensions: {
      codeReading: {
        label: 'Spec & Code Triage',
        shortLabel: 'Code Triage',
        description: 'Read plain specs, YAML/JSON, Python, gcloud, SQL, and Terraform line by line to spot defects'
      },
      contextControl: {
        label: 'Context & Token Hygiene',
        shortLabel: 'Context',
        description: 'Frame crisp specs, bound the active working set, and prevent context bloat or amnesia'
      },
      agentVerification: {
        label: 'Agent Loops & Verification',
        shortLabel: 'Verification',
        description: 'Design layered verification loops, MCP boundaries, sandboxes, and anti-hallucination evals'
      },
      gcpArchitecture: {
        label: 'GCP Cloud Architecture',
        shortLabel: 'GCP Arch',
        description: 'Master Cloud Run, VPC/GKE, Terraform, BigQuery, and Vertex AI engineering trade-offs'
      },
      costSecurity: {
        label: 'FinOps & Security Guardrails',
        shortLabel: 'Cost & Sec',
        description: 'Protect production with least privilege, budget hard caps, dry runs, and observability'
      }
    },
    sectors: {
      'sector-0': {
        levelRange: 'L0 → L1',
        title: 'Launchpad Camp (Zero Coding Required)',
        subtitle: 'Start with zero coding background: diagnose plain-English prompts, fix amnesia & hallucinations, and read your first YAML config',
        sourceLabel: 'Zero-to-One · Antigravity'
      },
      'sector-1': {
        levelRange: 'L1 → L2',
        title: 'Agent Specs & Context Control',
        subtitle: 'Antigravity Foundations: bounded specs, token budgets, /compact, /btw, and controlled Agent Loops',
        sourceLabel: 'Antigravity Learn'
      },
      'sector-2': {
        levelRange: 'L2 → L3',
        title: 'Verification Guardrails & Security Boundaries',
        subtitle: 'Layered verification against fake-green mocks, OS sandbox Deny Rules, and keyless GCP IAM',
        sourceLabel: 'Antigravity + GCP IAM'
      },
      'sector-3': {
        levelRange: 'L3 → L4',
        title: 'GCP Compute, Networking & IaC',
        subtitle: 'Cloud Run scaling math, VPC Flow Logs debugging, and Terraform deletion protection',
        sourceLabel: 'GCP Docs + Learn'
      },
      'sector-4': {
        levelRange: 'L4 Capstone',
        title: 'Open Lakehouse & Enterprise Agentic AI',
        subtitle: 'BigQuery cost guardrails, Vertex AI RAG ACL & evals, and cross-cloud open lakehouse go-live',
        sourceLabel: 'GCP Architecture Center'
      }
    },
    sources: {
      'antigravity-learn': {
        title: 'Google Antigravity Learn',
        subtitle: 'Prompting, Context & Tokens, Agent Loops, Verification & Guardrails',
        url: 'https://antigravity.google/docs/learn/'
      },
      'gcp-learn': {
        title: 'Google Cloud Learn',
        subtitle: 'Cloud Engineer, Architect, and Generative AI learning paths & certifications',
        url: 'https://cloud.google.com/learn'
      },
      'gcp-docs-zh': {
        title: 'Google Cloud Documentation',
        subtitle: 'IAM, Cloud Run, VPC, Terraform, BigQuery, Vertex AI, and Cloud Architecture Center',
        url: 'https://docs.cloud.google.com/'
      }
    }
  };
});
