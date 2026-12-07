(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const schema = require('./schema.js');
    const primers = require('./primers.js');
    const s0 = require('./sector0-zero.js');
    const s1 = require('./sector1-agent.js');
    const s2 = require('./sector2-guard.js');
    const s3 = require('./sector3-gcp.js');
    const s4 = require('./sector4-aiops.js');
    module.exports = factory(schema, primers, s0, s1, s2, s3, s4);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(
      root.CloudAgentOps,
      factory(
        root.CloudAgentOps,
        root.CloudAgentOps.TICKET_META || {},
        root.CloudAgentOps.SECTOR_0_TICKETS || [],
        root.CloudAgentOps.SECTOR_1_TICKETS || [],
        root.CloudAgentOps.SECTOR_2_TICKETS || [],
        root.CloudAgentOps.SECTOR_3_TICKETS || [],
        root.CloudAgentOps.SECTOR_4_TICKETS || []
      )
    );
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (schema, metaMap, s0, s1, s2, s3, s4) {
  'use strict';

  function enrichTicket(ticket) {
    const meta = metaMap[ticket.id];
    if (!meta) return ticket;
    return {
      ...ticket,
      order: meta.order !== undefined ? meta.order : ticket.order,
      level: meta.level || ticket.level,
      primer: meta.primer || ticket.primer
    };
  }

  const TICKETS = [...s0, ...s1, ...s2, ...s3, ...s4]
    .map(enrichTicket)
    .sort((a, b) => a.order - b.order);

  const TICKET_BY_ID = Object.fromEntries(TICKETS.map((t) => [t.id, t]));

  const OFFICIAL_SOURCES = [
    {
      id: 'antigravity-learn',
      title: 'Google Antigravity Learn',
      subtitle: 'Prompting、Context & Tokens、Agent Loop、Verification & Guardrails',
      url: 'https://antigravity.google/docs/learn/'
    },
    {
      id: 'gcp-learn',
      title: 'Google Cloud Learn',
      subtitle: 'Cloud Engineer / Architect / Generative AI 學習路徑與認證體系',
      url: 'https://cloud.google.com/learn'
    },
    {
      id: 'gcp-docs-zh',
      title: 'Google Cloud 繁體中文說明文件',
      subtitle: 'IAM、Cloud Run、VPC、Terraform、BigQuery、Vertex AI 與架構中心',
      url: 'https://docs.cloud.google.com/?hl=zh-tw'
    }
  ];

  function getTicketById(id) {
    return TICKET_BY_ID[id] || null;
  }

  function getTicketsBySector(sectorId) {
    return TICKETS.filter((t) => t.sectorId === sectorId);
  }

  return {
    DIMENSIONS: schema.DIMENSIONS,
    SECTORS: schema.SECTORS,
    TICKETS,
    OFFICIAL_SOURCES,
    getTicketById,
    getTicketsBySector
  };
});
