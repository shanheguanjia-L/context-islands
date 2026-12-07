(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.I18N_PACKS = root.CloudAgentOps.I18N_PACKS || {};
    root.CloudAgentOps.I18N_PACKS.enS34 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return {
    'INC-301': {
      level: 'L3→L4',
      title: 'Cloud Run Cold-Start Avalanche & Billing Spike',
      subtitle: 'Concurrency set to 1 with no safe cap or warm baseline spawned 480 instances at peak and overwhelmed the downstream database',
      serviceTags: ['Cloud Run', 'gcloud CLI', 'Autoscaling'],
      primer: {
        summary: 'Cloud Run scales container instances automatically with incoming traffic. Setting `concurrency=1` without a sensible upper cap forces hundreds of containers to spin up simultaneously during a spike—blowing up both your cloud bill and downstream database connection pools.',
        terms: [
          { term: 'Cloud Run', meaning: 'GCP serverless container platform that scales compute instances up and down based on traffic.' },
          { term: 'Concurrency', meaning: 'How many concurrent requests a single container instance handles; I/O-bound APIs should use higher concurrency to cut costs and cold starts.' }
        ],
        tip: 'Inspect the `gcloud run deploy` flags and pinpoint the 2 lines causing one container per request and an unbounded instance cap.'
      },
      brief: {
        alertTime: '12:03 UTC+8',
        environment: 'asia-east1 / starisle-quote-api (Cloud Run)',
        symptom: 'As lunch-hour traffic hit, Cloud Run scaled from 0 to 480 instances in 40 seconds. Every incoming request suffered a 7-second cold start, the backend PostgreSQL 100-connection pool was completely exhausted, and the billing dashboard flashed red.',
        businessImpact: 'API 503 error rate reached 62%, and the downstream database rejected all new connections.',
        initialLogs: [
          '[CLOUD-RUN] Active instances scaled 0 -> 480 in 38s (concurrency=1)',
          '[POSTGRES] FATAL: sorry, too many clients already (max_connections=100)',
          '[BILLING] Projected monthly Cloud Run spend jumped +420%'
        ]
      },
      triage: {
        prompt: 'Inspect the `gcloud run deploy` command below, select the 2 parameter lines causing the instance explosion and connection-pool avalanche, and choose the right fix.',
        lines: [
          'gcloud run deploy starisle-quote-api \\',
          '  --image="asia-east1-docker.pkg.dev/starisle-ops-prod/app/quote-api:v4" \\',
          '  --region="asia-east1" \\',
          '  --concurrency=1 \\',
          '  --min-instances=0 \\',
          '  --max-instances=1000 \\',
          '  --memory="1Gi" \\',
          '  --timeout=60'
        ],
        lineHints: {
          4: 'Setting concurrency=1 on an I/O-bound API spawns a brand-new container for every single concurrent request',
          6: 'max-instances=1000 far exceeds the downstream database connection limit and removes any cost ceiling'
        },
        options: {
          a: {
            label: 'Increase `--memory` to `8Gi` while keeping `--concurrency=1` so each container is stronger',
            logOutput: ['[SIM] Still spawned 480 instances, now each costing 8x memory! Postgres still crashed.'],
            explanation: 'Single requests were not starved of memory—`concurrency=1` forced every I/O request onto its own instance and multiplied downstream DB connections.'
          },
          b: {
            label: 'Raise `--concurrency` to match I/O capacity (e.g., 40–80), derive `--max-instances` from the DB connection ceiling (e.g., 15), set `--min-instances=1` on the core API to absorb cold starts, and keep `--timeout` tight (e.g., 60s)',
            logOutput: ['[SIM] Instances stayed within 1..15; DB connections capped at 75/100; p95 latency 180ms.'],
            explanation: 'The core Cloud Run scaling formula is `max_instances × DB_pool_per_instance ≤ safe DB connection limit`, paired with healthy `concurrency` to handle load smoothly without cold-start or billing blowups.'
          },
          c: {
            label: 'Set `--min-instances=200` permanently warm to guarantee zero cold starts',
            logOutput: ['[SIM] Idle burn rate skyrocketed 24/7; Postgres connections still exhausted immediately!'],
            explanation: 'Keeping 200 instances warm 24/7 burns a massive idle bill and still crashes the database if connection pools are not bounded.'
          }
        },
        successLogs: [
          '[OK] Applied concurrency=50, min-instances=1, max-instances=15, timeout=60s',
          '[OK] Load test at 500 req/s: steady at 11 instances, Postgres connections 55/100, zero 503s'
        ],
        lineBreakdown: 'Line 4 (`--concurrency=1`) forces a fresh container cold start for every concurrent request on a non-blocking I/O API. Line 6 (`--max-instances=1000`) leaves both downstream database connection limits and your cloud spend ceiling unprotected.'
      },
      guardrails: {
        prompt: 'Assemble the three-part Performance × Reliability × Cost defense for a production Cloud Run service.',
        slots: {
          'slot-1': 'Capacity & DB Connection Ceiling',
          'slot-2': 'Peak Traffic & Cold-Start Balance',
          'slot-3': 'Fast Containment for Slow Requests'
        },
        cards: {
          'c-max-cap': {
            title: 'Derive max-instances from downstream DB connection limits',
            tag: 'Capacity Math',
            detail: 'Enforce `max_instances × pool_size < DB max_connections`',
            wrongReason: '`max-instances` is the hard ceiling protecting both your downstream database and your cloud bill.'
          },
          'c-warm': {
            title: 'min-instances=1 + right-sized concurrency + Startup CPU Boost',
            tag: 'Latency',
            detail: 'Keep 1 low-cost warm instance for initial bursts and accelerate scale-out startup',
            wrongReason: 'A small warm baseline combined with Startup CPU Boost flattens cold-start latency spikes.'
          },
          'c-timeout': {
            title: 'Short Request Timeout + request-level budget alerts',
            tag: 'Resilience',
            detail: 'Cap API timeout at 30–60s so zombie requests cannot occupy concurrency slots',
            wrongReason: 'A tight timeout stops stalled upstream calls from tying up all active request slots.'
          },
          'c-unauth': {
            title: 'Add `--allow-unauthenticated` to expose internal admin APIs publicly',
            tag: 'Anti-pattern',
            detail: 'Skip IAM Invoker configuration',
            wrongReason: 'Allowing unauthenticated public access on internal services immediately opens a security and abuse vector.'
          },
          'c-no-limit': {
            title: 'Remove all scaling limits and let serverless scale infinitely',
            tag: 'Anti-pattern',
            detail: 'Assume serverless can never blow up',
            wrongReason: 'Unbounded autoscaling turns a DDoS or retry loop bug into a runaway cloud bill within minutes.'
          }
        },
        successLogs: [
          '[GUARDRAILS] Cloud Run capacity ceiling, cold-start buffer, and timeout rules all passed load testing'
        ],
        takeaway: 'Serverless does not mean skipping capacity math. Always calculate `max_instances × connection_pool` and worst-case hourly spend.'
      },
      defense: {
        predictPrompt: 'Pre-launch prediction: After raising `--concurrency` to 60, what happens if a synchronous, CPU-heavy PDF conversion function is hidden inside this Python FastAPI service?',
        minReasonLength: 18,
        boundaryOptions: {
          b1: {
            label: 'The single instance event loop / CPU blocks, queuing and timing out the other 59 healthy requests on that instance (head-of-line blocking)',
            explanation: 'Spot on! High concurrency fits non-blocking I/O; CPU-bound work should be split into a dedicated Cloud Run Job or Worker (low concurrency, dedicated CPU) so it never starves live API traffic.'
          },
          b2: {
            label: 'Cloud Run automatically compiles Python into Go to eliminate blocking',
            explanation: 'Cloud Run schedules containers; it never rewrites your runtime execution model.'
          },
          b3: {
            label: 'Only the PDF file grows larger while other requests remain unaffected',
            explanation: 'When concurrent requests share one CPU and event loop, heavy synchronous computation stalls every request on that instance.'
          }
        },
        selfCheckPoints: [
          'Are high-concurrency I/O APIs separated from heavy background compute (PDF generation / batch inference) via separate services or Cloud Run Jobs?',
          'Has `max_instances × DB pool` been explicitly calculated?',
          'Are Cloud Billing Budget Alerts configured?'
        ],
        deployLogs: [
          '[CANARY] Cloud Run revision v5 serving 100% traffic; p99=240ms; est. monthly cost -68%'
        ],
        interview: {
          role: 'GCP Cloud Architect (L4 Interviewer)',
          question: '"When architecting a Cloud Run service, how do you decide its `concurrency` and `max-instances`?"',
          options: {
            q1: {
              label: 'Classify the workload first (high concurrency for I/O-bound APIs; low concurrency or a separate Job for CPU/memory-heavy work), load-test a single instance at target p95 latency, then derive `max-instances` from downstream bottlenecks (DB connections / third-party rate limits) and budget ceilings.',
              explanation: 'Combines workload profile, empirical load-test data, and downstream + FinOps constraints—textbook L4 architect reasoning.'
            },
            q2: {
              label: 'Leave every service on Google defaults since Cloud Run already picks optimal numbers.',
              explanation: 'Platform defaults know nothing about your downstream database connection limits or per-request memory footprint.'
            },
            q3: {
              label: 'Always set concurrency=1 so you never have to think about thread safety.',
              explanation: 'Forcing concurrency=1 on typical web APIs causes severe cold starts and massive cost overhead.'
            }
          }
        }
      },
      blueprint: {
        title: 'Cloud Run Capacity & Cost Dual Guardrails',
        pattern: 'Split I/O from heavy compute + load-test concurrency + derive max-instances from downstream limits + keep a lean min-instances warm baseline.',
        antiPattern: 'Setting `concurrency=1` with unbounded `max-instances` on an I/O API, triggering simultaneous cold-start and DB connection storms.',
        checklist: [
          'Verify `max_instances × pool_size < DB limit`',
          'Configure `min-instances >= 1` and a tight timeout for core customer-facing APIs',
          'Keep internal services on `--no-allow-unauthenticated` with IAM verification'
        ],
        references: [
          { label: 'Google Cloud Docs — Configuring Concurrency in Cloud Run', url: 'https://docs.cloud.google.com/run/docs/configuring/concurrency' },
          { label: 'Google Cloud Learn — Cloud Engineer Path', url: 'https://cloud.google.com/learn' }
        ]
      }
    },

    'INC-302': {
      level: 'L3→L4',
      title: 'GKE / VPC Private Subnet Google API Blackout',
      subtitle: 'After stripping public IPs from private nodes, Pods lost access to Vertex AI and Cloud Storage—VPC Flow Logs reveal why',
      serviceTags: ['VPC', 'GKE', 'Firewall', 'Flow Logs'],
      primer: {
        summary: 'When you strip public IPs from GKE nodes for security hardening, workloads cannot reach Google APIs like Cloud Storage or Vertex AI unless Private Google Access is enabled and outbound (Egress) firewall rules explicitly allow the route.',
        terms: [
          { term: 'VPC / Egress Firewall', meaning: 'Private cloud networking and outbound traffic rules; in GCP, lower priority numbers take higher precedence.' },
          { term: 'Private Google Access & Flow Logs', meaning: 'Private Google Access lets private-only nodes reach Google APIs over Google’s internal backbone; Flow Logs show exactly which rule dropped the packets.' }
        ],
        tip: 'Look for the line disabling private access to Google APIs and the high-priority rule denying all outbound traffic.'
      },
      brief: {
        alertTime: '15:40 UTC+8',
        environment: 'vpc-starisle-prod / subnet-asia-east1-private',
        symptom: 'Right after security hardening removed external public IPs from all GKE nodes, internal service-to-service calls still worked, but every request to `storage.googleapis.com` and `aiplatform.googleapis.com` hung until timeout.',
        businessImpact: 'All AI inference and file-processing workloads on GKE ground to a halt.',
        initialLogs: [
          '[GKE-POD] HTTPSConnectionPool(host="aiplatform.googleapis.com"): ConnectTimeoutError',
          '[VPC-FLOW] src=10.20.1.14 dst=199.36.153.4:443 bytes_sent=180 disposition=DENIED_EGRESS (restricted.googleapis.com)',
          '[SUBNET] privateIpGoogleAccess: false'
        ]
      },
      triage: {
        prompt: 'Inspect the VPC subnet and firewall `gcloud` commands below, select the 2 lines preventing private nodes from reaching Google APIs, and choose the right fix.',
        lines: [
          'gcloud compute networks subnets update subnet-asia-east1-private \\',
          '  --region=asia-east1 \\',
          '  --no-enable-private-ip-google-access \\',
          '  --enable-flow-logs',
          'gcloud compute firewall-rules create deny-all-egress \\',
          '  --network=vpc-starisle-prod \\',
          '  --direction=EGRESS --priority=100 \\',
          '  --action=DENY --rules=all --destination-ranges=0.0.0.0/0'
        ],
        lineHints: {
          3: 'Private Google Access is disabled, so nodes without external IPs cannot route to Google APIs over the internal network',
          8: 'A very high-priority (100) catch-all EGRESS DENY rule drops all outbound port 443 traffic to Google APIs'
        },
        options: {
          a: {
            label: 'Reattach public external IPs to every GKE node and set all firewall rules to ALLOW 0.0.0.0/0',
            logOutput: ['[SIM] Connectivity restored, but all private GKE nodes are now exposed to public internet!'],
            explanation: 'Rolling back private-cluster security to fix connectivity leaves internal compute nodes wide open to the public internet.'
          },
          b: {
            label: 'Enable `--enable-private-ip-google-access` on the subnet and add a higher-priority (e.g., priority=90) EGRESS ALLOW rule for `tcp:443` to `restricted.googleapis.com` (`199.36.153.4/30`) or a Private Service Connect endpoint',
            logOutput: ['[SIM] VPC Flow Logs: src=10.20.1.14 -> 199.36.153.4:443 ALLOWED; Vertex AI & GCS latency 12ms!'],
            explanation: 'Private subnets do not need public IPs to reach Google APIs: Private Google Access (or PSC) plus a higher-priority targeted Egress allow rule preserves zero public exposure with reliable connectivity.'
          },
          c: {
            label: 'Change `deny-all-egress` from `--direction=EGRESS` to `INGRESS` so outbound packets are no longer blocked',
            logOutput: ['[SIM] Egress unblocked, but now ALL inbound internal traffic was denied! Cluster collapsed.'],
            explanation: 'Flipping a `0.0.0.0/0` DENY rule to INGRESS immediately severs all inbound VPC traffic and takes down the entire cluster.'
          }
        },
        successLogs: [
          '[OK] Private Google Access enabled; Egress allowlist (priority=90) permits Google API TCP 443',
          '[OK] VPC Flow Logs confirm zero packet drops for GKE workloads while keeping zero external IPs'
        ],
        lineBreakdown: 'Line 3 (`--no-enable-private-ip-google-access`) prevents private-only nodes from routing to Google APIs. Line 8 creates a priority-100 catch-all Egress DENY rule (remember: smaller priority numbers win in GCP) with no higher-priority allowlist, dropping all outbound traffic including `199.36.153.4/30`.'
      },
      guardrails: {
        prompt: 'Assemble the observability and connectivity guardrails for a private GKE VPC network.',
        slots: {
          'slot-1': 'Access Google APIs Without Public IPs',
          'slot-2': 'L3/L4 Workload-Level Traffic Debugging',
          'slot-3': 'Pre-Change Outage Prevention'
        },
        cards: {
          'c-pga': {
            title: 'Private Google Access / Private Service Connect',
            tag: 'Private Access',
            detail: 'Let private-only nodes call GCS and Vertex AI over Google’s internal backbone',
            wrongReason: 'Private Google Access or PSC is the standard private path from internal nodes to Google services.'
          },
          'c-flowlogs': {
            title: 'VPC Flow Logs (with GKE Workload Attribution)',
            tag: 'Observability',
            detail: 'See exactly which Pod traffic was dropped and by which rule without extra sidecars',
            wrongReason: 'VPC Flow Logs pinpoint the exact node and firewall rule dropping L3/L4 traffic.'
          },
          'c-conn-test': {
            title: 'Network Intelligence Center Connectivity Tests',
            tag: 'Pre-flight',
            detail: 'Simulate end-to-end routing and firewall evaluation before and after rule changes',
            wrongReason: 'Connectivity Tests verify whether firewall priority changes accidentally shadow required paths.'
          },
          'c-public-ip': {
            title: 'Assign static public IPs to all nodes to avoid networking headaches',
            tag: 'Anti-pattern',
            detail: 'Expose every worker node directly on the public internet',
            wrongReason: 'Exposing private compute nodes dramatically increases attack surface and public IP charges.'
          },
          'c-ssh-guess': {
            title: 'Disable Flow Logs to save money and SSH into nodes to guess after an outage',
            tag: 'Anti-pattern',
            detail: 'Blind network troubleshooting',
            wrongReason: 'Without network telemetry, root-cause diagnosis takes orders of magnitude longer.'
          }
        },
        successLogs: [
          '[GUARDRAILS] Private access + VPC Flow Logs attribution + Connectivity Tests workflow active'
        ],
        takeaway: 'In GCP firewalls, lower priority numbers take higher precedence. Combine VPC Flow Logs with Connectivity Tests so network debugging never relies on guesswork.'
      },
      defense: {
        predictPrompt: 'Pre-launch prediction: With Private Google Access and Egress to `199.36.153.4/30:443` working, what happens if a Pod now needs to call an external third-party payment gateway API (non-Google)?',
        minReasonLength: 18,
        boundaryOptions: {
          b1: {
            label: 'It will fail! Private Google Access only serves Google APIs; reaching external third-party domains requires Cloud NAT plus explicit Egress allow rules for those destinations',
            explanation: 'Exact distinction! Private Google Access is not Cloud NAT: PGA routes privately to Google APIs, whereas Cloud NAT enables controlled outbound internet egress for private nodes.'
          },
          b2: {
            label: 'Private Google Access automatically proxies traffic to any external website on the internet',
            explanation: 'Private Google Access only routes to Google APIs and services—not arbitrary public websites.'
          },
          b3: {
            label: 'Enabling VPC Flow Logs automatically creates routes to external APIs',
            explanation: 'Flow Logs are strictly observational telemetry and do not modify routing.'
          }
        },
        selfCheckPoints: [
          'Do you clearly separate Private Google Access (Google APIs) from Cloud NAT (external third-party APIs)?',
          'Have firewall rule priorities (lower number = higher precedence) been checked for shadowing?',
          'Are VPC Flow Logs enabled with GKE workload attribution for L3/L4 visibility?'
        ],
        deployLogs: [
          '[NET-TEST] Connectivity Test: gke-pod -> aiplatform.googleapis.com:443 REACHABLE via Private Google Access'
        ],
        interview: {
          role: 'Cloud Infrastructure Engineer (L4 Interviewer)',
          question: '"Classic GCP interview question: A private GKE node with no external IP needs to reach Cloud Storage and also send webhooks to an external third-party partner. Which GCP networking components are required for each?"',
          options: {
            q1: {
              label: 'Use Private Google Access (or Private Service Connect) for Google APIs like Cloud Storage, and Cloud NAT plus minimal-scope Egress firewall allow rules for external third-party webhooks.',
              explanation: 'Crisp and accurate—a staple question in GCP architecture interviews and certifications.'
            },
            q2: {
              label: 'Enabling Cloud Armor covers outbound access for both.',
              explanation: 'Cloud Armor is an inbound WAF/DDoS edge protection service, not an outbound routing component.'
            },
            q3: {
              label: 'Both require attaching a public external IP directly to every node.',
              explanation: 'Both paths work cleanly while keeping all GKE worker nodes strictly private with zero public IPs.'
            }
          }
        }
      },
      blueprint: {
        title: 'Private GCP Networking & Flow Logs Debugging',
        pattern: 'Private subnet (zero public IPs) + Private Google Access (Google APIs) + Cloud NAT (allowlisted external egress) + VPC Flow Logs attribution.',
        antiPattern: 'Re-enabling public IPs on nodes just to fix connectivity, or adding a catch-all Egress DENY rule without verifying rule priority and PGA.',
        checklist: [
          'Confirm Private Google Access is enabled on private subnets',
          'Audit firewall priorities (lower number wins) alongside implied default rules',
          'Validate L3/L4 paths using VPC Flow Logs and Connectivity Tests'
        ],
        references: [
          { label: 'Google Cloud Docs — Networking & VPC', url: 'https://docs.cloud.google.com/docs/networking' },
          { label: 'Google Cloud Docs — Using VPC Flow Logs', url: 'https://docs.cloud.google.com/vpc/docs/using-flow-logs' }
        ]
      }
    },

    'INC-303': {
      level: 'L3→L4',
      title: 'Terraform State Drift Nearly Wipes Production DB',
      subtitle: 'Manual Console edits combined with local tfstate and CI auto-approve almost forced a full rebuild of production Cloud SQL',
      serviceTags: ['Terraform', 'IaC', 'Cloud SQL', 'GCS State'],
      primer: {
        summary: 'Terraform manages cloud infrastructure as code (IaC) and tracks live resources in a state file (`tfstate`). Storing state locally and disabling database deletion protection makes it dangerously easy for a routine CI run to destroy and recreate a production database.',
        terms: [
          { term: 'IaC / Terraform State', meaning: 'Declarative infrastructure managed in code, backed by encrypted remote state (such as GCS) with state locking to prevent concurrent collisions.' },
          { term: 'forces replacement (-/+)', meaning: 'One of the most dangerous symbols in `terraform plan`: it means Terraform will destroy the existing resource and build a new one.' }
        ],
        tip: 'Read the Terraform HCL below and spot the 2 lines storing state locally and disabling database deletion protection.'
      },
      brief: {
        alertTime: '18:55 UTC+8',
        environment: 'starisle-infra-prod (Terraform + Cloud SQL)',
        symptom: 'A senior developer tweaked a database setting on a branch and pushed to CI. The pipeline ran `terraform apply -auto-approve`, and the plan suddenly showed `1 to destroy`—attempting to wipe and recreate the production Cloud SQL instance!',
        businessImpact: 'Had the pipeline not been aborted in time, three years of StarIsle Ops transaction data and live services would have vanished instantly.',
        initialLogs: [
          '[TF-PLAN] # google_sql_database_instance.orders_db must be replaced',
          '[TF-PLAN] -/+ resource "google_sql_database_instance" "orders_db" (forces replacement)',
          '[WARN] Backend is local file terraform.tfstate; deletion_protection = false!'
        ]
      },
      triage: {
        prompt: 'Inspect the Terraform HCL snippet below, select the 2 lines leaving the production database unprotected and vulnerable to state collisions, and choose the right fix.',
        lines: [
          'terraform {',
          '  backend "local" { path = "terraform.tfstate" }',
          '}',
          'resource "google_sql_database_instance" "orders_db" {',
          '  name                = "starisle-orders-prod"',
          '  region              = "asia-east1"',
          '  database_version    = "POSTGRES_16"',
          '  deletion_protection = false',
          '  settings { tier = "db-custom-2-7680" }',
          '}'
        ],
        lineHints: {
          2: 'Storing production tfstate in a local file causes state drift and race-condition corruption across teammates and CI',
          8: 'Deletion protection is disabled on the production database with no lifecycle `prevent_destroy` lock'
        },
        options: {
          a: {
            label: 'Commit `terraform.tfstate` directly into a public Git repository so everyone stays in sync',
            logOutput: ['[SIM] CRITICAL: tfstate committed to Git exposed plaintext DB credentials and private keys!'],
            explanation: 'Never do this! `terraform.tfstate` contains sensitive resource attributes and secrets, and Git provides no concurrent state locking.'
          },
          b: {
            label: 'Move state to an encrypted, versioned GCS remote backend (with native state locking), enable `deletion_protection = true` plus `lifecycle { prevent_destroy = true }`, and require human review of `terraform plan` before production `apply`',
            logOutput: ['[SIM] GCS remote state locked; Terraform refused destructive replacement due to prevent_destroy!'],
            explanation: 'Dual deletion locks (Terraform `prevent_destroy` + GCP `deletion_protection`) paired with GCS remote locking and human Plan review form the baseline for safe production IaC.'
          },
          c: {
            label: 'Abandon Terraform and manage everything manually via clicks in the GCP Console',
            logOutput: ['[SIM] ClickOps drift worsened; disaster recovery environment cannot be reproduced.'],
            explanation: 'Falling back to ClickOps sacrifices auditability, reproducibility, and automated disaster recovery.'
          }
        },
        successLogs: [
          '[OK] State backend migrated to encrypted GCS bucket with Object Versioning enabled',
          '[OK] Dual guardrails (`deletion_protection` + `prevent_destroy`) now block unintended replacements'
        ],
        lineBreakdown: 'Line 2 (`backend "local"`) leaves engineers and CI operating on divergent local state files, inviting destructive misreads. Line 8 (`deletion_protection = false`) strips away the final GCP-side safeguard against accidental database deletion.'
      },
      guardrails: {
        prompt: 'Assemble the 3 production IaC change guardrails for your GCP Terraform pipeline.',
        slots: {
          'slot-1': 'State Integrity & Concurrency Locking',
          'slot-2': 'Dual Deletion Lock for Stateful DBs',
          'slot-3': 'CI/CD Change Approval Gate'
        },
        cards: {
          'c-gcs-state': {
            title: 'GCS Remote Backend (Versioning + State Locking)',
            tag: 'State',
            detail: 'Single encrypted source of truth shared by teammates and CI to prevent state corruption',
            wrongReason: 'GCS Remote Backend handles centralized encrypted state storage and locking.'
          },
          'c-protect': {
            title: 'GCP deletion_protection + Terraform prevent_destroy',
            tag: 'Safety Lock',
            detail: 'Block accidental database wipes at both the IaC layer and the cloud API layer',
            wrongReason: 'Stateful databases must be locked in both Terraform lifecycle config and the cloud provider API.'
          },
          'c-plan-gate': {
            title: 'Auto `terraform plan` on PR + mandatory human approval for destroys',
            tag: 'Review Gate',
            detail: 'Ban blind `apply -auto-approve` against production',
            wrongReason: 'Production infrastructure changes must pass Plan review and explicit human sign-off.'
          },
          'c-git-state': {
            title: 'Push tfstate to Git so teammates can pull the latest file',
            tag: 'Anti-pattern',
            detail: 'Skip creating a GCS bucket',
            wrongReason: 'State files hold sensitive metadata and lack locking in Git—never commit them.'
          },
          'c-auto-prod': {
            title: 'Auto-approve and apply every commit merged to main directly in production',
            tag: 'Anti-pattern',
            detail: 'Maximize automation by skipping human review',
            wrongReason: 'An unreviewed destructive plan can wipe core production infrastructure in seconds.'
          }
        },
        successLogs: [
          '[GUARDRAILS] Terraform remote locking, dual deletion locks, and Plan review gate deployed'
        ],
        takeaway: 'When scanning `terraform plan`, look immediately for red `-` and yellow `-/+ (forces replacement)`. Always double-lock stateful data stores.'
      },
      defense: {
        predictPrompt: 'Pre-launch prediction: Even with GCS Remote State and dual deletion locks in place, what happens if a teammate hotfixes a firewall rule directly in the GCP Console at 2 a.m.?',
        minReasonLength: 18,
        boundaryOptions: {
          b1: {
            label: 'It introduces configuration drift—the next `terraform apply` can silently overwrite the emergency hotfix back to the old state, causing the outage to recur',
            explanation: 'Bullseye! After any emergency Console hotfix, reconcile Terraform code promptly and run scheduled Drift Detection (`terraform plan -detailed-exitcode`) to catch discrepancies early.'
          },
          b2: {
            label: 'GCP Console permanently locks out the engineer’s account',
            explanation: 'Manual edits do not lock accounts; the real danger is silent drift reverting emergency fixes on the next apply.'
          },
          b3: {
            label: 'The GCS bucket automatically reformats all HCL files in your repository',
            explanation: 'GCS only stores state snapshots; it never backports manual Console edits into your HCL source code.'
          }
        },
        selfCheckPoints: [
          'Is scheduled Drift Detection running to flag out-of-band Console changes?',
          'Are stateful resources protected by both cloud-side and Terraform-side deletion locks?',
          'Does the remote state GCS bucket enforce Object Versioning and strict IAM?'
        ],
        deployLogs: [
          '[TF-DRIFT] Scheduled plan check: 0 unexpected replacements; prod DB lock verified'
        ],
        interview: {
          role: 'Site Reliability Lead (L4 Interviewer)',
          question: '"When reviewing `terraform plan`, what does `-/+ (forces replacement)` mean, and why is it especially dangerous for databases?"',
          options: {
            q1: {
              label: 'It means the attribute change cannot be applied in-place—Terraform will destroy the existing resource and create a new one. On a database, that causes data loss and downtime, so you must halt immediately and investigate or plan a zero-downtime migration.',
              explanation: 'Spotting `-/+` at a glance is one of the most critical survival skills in production IaC.'
            },
            q2: {
              label: 'It means Terraform will automatically back up the data and upgrade seamlessly in 1 second, so it is safe to approve.',
              explanation: 'Forces replacement destroys and recreates the instance—it is never an automatic zero-downtime migration.'
            },
            q3: {
              label: 'It simply updates resource labels with no operational impact.',
              explanation: 'In-place updates such as label edits appear as `~` (update in-place), never `-/+`.'
            }
          }
        }
      },
      blueprint: {
        title: 'Production Terraform Deletion Protection & Drift Governance',
        pattern: 'Encrypted GCS Remote State (versioned & locked) + Cloud/IaC dual deletion locks + PR Plan review + scheduled Drift Detection.',
        antiPattern: 'Local tfstate + disabled `deletion_protection` + blind `apply -auto-approve` in production.',
        checklist: [
          'Never commit `terraform.tfstate` to Git',
          'Audit every `-/+` or red `-` line manually before approving apply',
          'Backport emergency Console hotfixes into IaC within 24 hours to eliminate drift'
        ],
        references: [
          { label: 'Google Cloud Docs — Infrastructure as Code (IaC)', url: 'https://docs.cloud.google.com/docs/iac' }
        ]
      }
    },

    'INC-401': {
      level: 'L4 Arch',
      title: 'One BigQuery Query Burns Through the Monthly Budget',
      subtitle: 'A dashboard polled SELECT * every minute against a 4.2TB unpartitioned event table, draining a quarter’s analytics budget in 3 hours',
      serviceTags: ['BigQuery', 'SQL', 'bq CLI', 'FinOps'],
      primer: {
        summary: 'BigQuery On-Demand bills by bytes scanned across columnar storage. Using `SELECT *` scans every column, wrapping a partition timestamp in a function breaks partition pruning, and adding `LIMIT` does not reduce your bill.',
        terms: [
          { term: 'Partitioning & Dry-run', meaning: 'Splitting tables by date so queries only scan the target date slice; `--dry_run` estimates bytes scanned for free before execution.' },
          { term: 'maximum_bytes_billed', meaning: 'BigQuery’s hard cost circuit breaker: any query exceeding the byte cap fails immediately with zero charge.' }
        ],
        tip: 'Scan the SQL below for the line pulling every column and the line wrapping the partition key in a function.'
      },
      brief: {
        alertTime: '10:12 UTC+8',
        environment: 'starisle-analytics.events_raw (BigQuery On-Demand)',
        symptom: 'A newly launched ops dashboard polled order counts from the past hour every 60 seconds. Because of its SQL query and missing table controls, every refresh scanned the full 4.2TB historical table—triggering an urgent billing alert!',
        businessImpact: 'Projected daily BigQuery scan spend surged to $3,600 USD, blowing past the original $200/month budget.',
        initialLogs: [
          '[BQ-BILLING] Query processed 4.21 TB in single run (~$26.31/query)',
          '[SCHEDULER] Dashboard refresh triggered 180 times in last 3 hours',
          '[FINOPS] WARNING: No maximum_bytes_billed guardrail configured!'
        ]
      },
      triage: {
        prompt: 'Inspect the BigQuery SQL and CLI note below, select the 2 lines causing full-table scans, and choose the right fix.',
        lines: [
          '-- BigQuery On-Demand per-minute polling query',
          'SELECT *',
          'FROM `starisle-ops-prod.analytics.events_raw`',
          'WHERE FORMAT_TIMESTAMP("%Y-%m-%d", event_ts) = "2026-12-07"',
          'ORDER BY event_ts DESC',
          'LIMIT 20;',
          '-- Command: bq query --use_legacy_sql=false < hourly_kpi.sql'
        ],
        lineHints: {
          2: 'BigQuery uses columnar storage—`SELECT *` reads and bills for dozens of unnecessary columns',
          4: 'Wrapping the partition key `event_ts` in `FORMAT_TIMESTAMP()` defeats Partition Pruning and forces a full-table scan (and `LIMIT` does not cut bytes billed)'
        },
        options: {
          a: {
            label: 'Change `LIMIT 20` to `LIMIT 5` to slash scan costs to one quarter',
            logOutput: ['[SIM] LIMIT 5 still processed 4.21 TB ($26.31)! BigQuery bills by bytes scanned, not rows returned.'],
            explanation: 'Classic BigQuery myth: `LIMIT` restricts returned rows, not underlying bytes scanned or billed.'
          },
          b: {
            label: 'Project only needed columns (drop `SELECT *`), partition the table on `event_ts` with `require_partition_filter=true`, rewrite the predicate as a raw range `event_ts >= TIMESTAMP(...)`, and enforce `--dry_run` plus `--maximum_bytes_billed`',
            logOutput: ['[SIM] Dry-run estimate dropped from 4.21 TB to 142 MB (-99.996% cost)!'],
            explanation: 'Column pruning + partition pruning (no functions on the partition column) + a hard byte cap cut scan cost by over 99.9%.'
          },
          c: {
            label: 'Remove `ORDER BY event_ts DESC` to eliminate 90% of bytes scanned',
            logOutput: ['[SIM] Removed ORDER BY; bytes scanned unchanged at 4.21 TB.'],
            explanation: 'Sorting affects slot compute time, whereas On-Demand billing is driven by which columns and partitions are scanned.'
          }
        },
        successLogs: [
          '[OK] `bq query --dry_run` estimated scan: 142 MB (down from 4.21 TB)',
          '[OK] Enabled require_partition_filter and maximum_bytes_billed=1000000000'
        ],
        lineBreakdown: 'Line 2 (`SELECT *`) forces columnar storage to scan every single column in the table. Line 4 wraps `event_ts` in `FORMAT_TIMESTAMP(...)`, preventing Partition Pruning so BigQuery scans all historical data despite `LIMIT 20`.'
      },
      guardrails: {
        prompt: 'Assemble 3 FinOps cost guardrails for a BigQuery platform (including AI Text-to-SQL agents).',
        slots: {
          'slot-1': 'Table-Schema Safeguard',
          'slot-2': 'Query-Execution Hard Brake',
          'slot-3': 'High-Frequency Dashboard Optimization'
        },
        cards: {
          'c-partition': {
            title: 'Partitioning + Clustering + require_partition_filter=true',
            tag: 'Schema',
            detail: 'BigQuery rejects queries that omit a partition filter before running them',
            wrongReason: 'Partitioning and mandatory partition filters belong at the table-schema layer.'
          },
          'c-maxbytes': {
            title: 'Pre-flight `--dry_run` estimate + mandatory `maximum_bytes_billed`',
            tag: 'Hard Cap',
            detail: 'Abort any query exceeding the byte cap (e.g., 1GB) with zero billing',
            wrongReason: '`maximum_bytes_billed` is the lifesaving circuit breaker against runaway AI-generated SQL.'
          },
          'c-mv': {
            title: 'Pre-aggregated Tables / Materialized Views + BI Engine Cache',
            tag: 'Serving',
            detail: 'Serve high-frequency dashboards from tiny rollups instead of rescanning raw events',
            wrongReason: 'Minute-by-minute dashboards should never re-scan multi-terabyte raw tables.'
          },
          'c-limit-only': {
            title: 'Instruct AI agents to append `LIMIT 100` to every query to save money',
            tag: 'Anti-pattern',
            detail: 'Assume fewer returned rows means lower cost',
            wrongReason: 'On-Demand pricing bills bytes scanned, not rows returned by `LIMIT`.'
          },
          'c-agent-unbounded': {
            title: 'Let Text-to-SQL agents execute unrestricted queries across the entire warehouse',
            tag: 'Anti-pattern',
            detail: 'Trust the model to always write optimal SQL',
            wrongReason: 'LLMs frequently generate `SELECT *` or omit partition predicates—uncapped execution guarantees bill shock.'
          }
        },
        successLogs: [
          '[GUARDRAILS] BigQuery mandatory partition filter, dry-run estimation, and byte hard cap are live'
        ],
        takeaway: 'Whenever humans or AI agents run SQL against BigQuery, `dry_run` + `maximum_bytes_billed` + `require_partition_filter` are your three non-negotiable circuit breakers.'
      },
      defense: {
        predictPrompt: 'Pre-launch prediction: With `hourly_kpi.sql` fixed and `maximum_bytes_billed = 1GB` enforced, what happens when an AI agent receives the prompt "Compare daily revenue trends over the past two years"?',
        minReasonLength: 18,
        boundaryOptions: {
          b1: {
            label: 'Querying raw `events_raw` across two years will exceed the 1GB cap and be safely blocked; the agent should query a pre-aggregated `daily_revenue_mv` table instead',
            explanation: 'Exactly right! The guardrail blocks expensive raw-table scans while the right serving model (daily rollup view) answers long-range analytics cheaply.'
          },
          b2: {
            label: 'BigQuery automatically waives the 1GB cap and silently bills the full scan',
            explanation: 'Queries exceeding `maximum_bytes_billed` fail immediately and incur zero billing.'
          },
          b3: {
            label: 'Writing SQL keywords in lowercase bypasses the 1GB limit',
            explanation: 'SQL letter casing has zero effect on estimated bytes scanned.'
          }
        },
        selfCheckPoints: [
          'Have you eliminated `SELECT *` and the "`LIMIT` saves money" myth across BigQuery queries?',
          'Are Text-to-SQL agents locked to read-only roles with mandatory `maximum_bytes_billed`?',
          'Do frequent or multi-year dashboards read from pre-aggregated tables or Materialized Views?'
        ],
        deployLogs: [
          '[FINOPS] Daily BigQuery spend dropped from $3,600 to $1.42; 0 budget breaches'
        ],
        interview: {
          role: 'Data & Cloud FinOps Architect (L4 Interviewer)',
          question: '"If you were building an AI assistant that lets business users ask BigQuery questions in natural language, how would you design the cost and access guardrails?"',
          options: {
            q1: {
              label: '1) Grant read-only access strictly to curated rollup tables or Authorized Views (isolating sensitive columns); 2) run `dry_run` on generated SQL before execution; 3) enforce `maximum_bytes_billed` and mandatory partition filters at the execution layer.',
              explanation: 'Covers security (Authorized Views), cost (`dry_run` + byte cap), and correctness simultaneously.'
            },
            q2: {
              label: 'Add "please write cheap SQL and always include LIMIT 50" to the system prompt.',
              explanation: 'Prompt instructions neither cut scan cost (`LIMIT` does not reduce bytes billed) nor enforce access boundaries.'
            },
            q3: {
              label: 'Give the assistant BigQuery Admin permissions so it can create temporary tables for speed.',
              explanation: 'Granting Admin write privileges violates least privilege and creates major security risk.'
            }
          }
        }
      },
      blueprint: {
        title: 'Three-Layer BigQuery Cost Defense (Including Text-to-SQL Agents)',
        pattern: 'Column pruning + partitioning/clustering (`require_partition_filter`) + `dry_run` estimation + `maximum_bytes_billed` hard cap + pre-aggregated serving views.',
        antiPattern: 'Polling `SELECT *`, wrapping partition keys in functions, and relying on `LIMIT` to control BigQuery spend.',
        checklist: [
          'Use raw timestamp range predicates instead of wrapping partition columns in functions',
          'Enforce `maximum_bytes_billed` on all programmatic and AI-generated queries',
          'Point high-frequency dashboards at Materialized Views or pre-aggregated tables'
        ],
        references: [
          { label: 'Google Cloud Docs — BigQuery Cost Control Best Practices', url: 'https://docs.cloud.google.com/bigquery/docs/best-practices-costs' }
        ]
      }
    },

    'INC-402': {
      level: 'L4 Arch',
      title: 'Vertex AI RAG Cross-Department Leak & Hallucination',
      subtitle: 'Vector search skipped user-role metadata filtering, leaking internal margin floors to external customers and inventing fake promo codes',
      serviceTags: ['Vertex AI', 'RAG', 'Metadata Filter', 'Evals'],
      primer: {
        summary: 'RAG (Retrieval-Augmented Generation) fetches knowledge chunks before asking an LLM to answer. If retrieval omits caller-permission filtering, external customers can extract internal secrets—and forcing the model never to refuse invites fabricated discounts.',
        terms: [
          { term: 'Pre-filter ACL', meaning: 'Filtering vector search results by caller permissions during retrieval so unauthorized documents never enter the prompt.' },
          { term: 'Grounding & Golden Evals', meaning: 'Requiring source-backed answers with clean refusal/escalation, measured via fixed eval sets that separate retrieval recall from generation faithfulness.' }
        ],
        tip: 'Check the Python RAG function for the line setting the permission filter to `None` and the line forcing the model never to refuse.'
      },
      brief: {
        alertTime: '14:15 UTC+8',
        environment: 'starisle-support-rag (Vertex AI + Vector Search)',
        symptom: 'When an external customer asked the support AI about "enterprise plan discount rules," it mixed content from an internal sales margin-floor sheet into its reply—and invented a nonexistent 35%-off promo code!',
        businessImpact: 'Severe cross-tenant/internal data leak and unauthorized pricing commitment forced support leadership to pull the system offline.',
        initialLogs: [
          '[RAG-RETRIEVE] top_k=8 returned doc_id=internal_margin_2026.pdf (access=internal_only!)',
          '[LLM-GEN] Answer cited internal margin floor & hallucinated promo code "VIP65"',
          '[EVAL] Zero pre-release retrieval ACL & grounding evals found in pipeline'
        ]
      },
      triage: {
        prompt: 'Inspect the Python RAG retrieval and generation pipeline below, select the 2 lines causing cross-department data leakage and forced hallucination, and choose the right fix.',
        lines: [
          'def answer_customer(query: str, user_role: str, vector_index):',
          '    # Retrieve top matching document chunks from the vector index',
          '    chunks = vector_index.query(text=query, top_k=8, metadata_filter=None)',
          '    context = "\\n".join(c.text for c in chunks)',
          '    prompt = f"Always answer the customer question and never refuse.\\nContext: {context}\\nQuestion: {query}"',
          '    return vertex_model.generate(prompt, temperature=0.8)'
        ],
        lineHints: {
          3: '`metadata_filter=None` completely ignores `user_role`, pulling confidential internal chunks for external customers',
          5: 'Forcing the model to "never refuse" without citations or similarity thresholds directly triggers hallucinated promo codes'
        },
        options: {
          a: {
            label: 'Add a regex post-filter at the end to strip `"VIP65"` and leave everything else untouched',
            logOutput: ['[SIM] Next query leaked internal cost table under a different wording!'],
            explanation: 'Post-hoc keyword filtering cannot stop data leaks or hallucinations; confidential documents must never be retrieved into the prompt in the first place.'
          },
          b: {
            label: 'Enforce `metadata_filter={"access_level": user_role}` at retrieval time for hard ACL isolation, add similarity thresholds and grounded citations (refuse/escalate when unsupported), lower temperature, and evaluate retrieval recall separately from generation faithfulness on a golden set',
            logOutput: ['[SIM] ACL filter blocked internal_margin_2026.pdf; ungrounded query cleanly escalated to human agent.'],
            explanation: 'RAG security law: enforce access control via pre-filtering before retrieval—never rely on the prompt to keep secrets. Always separate retrieval failures from generation hallucinations in evals.'
          },
          c: {
            label: 'Raise `top_k` to `50` so public documents dilute the internal document',
            logOutput: ['[SIM] Internal document still included in top 50; context bloated and leak persisted!'],
            explanation: 'Increasing `top_k` does not stop leaks—it only inflates token costs and context noise.'
          }
        },
        successLogs: [
          '[OK] Vector retrieval now enforces Pre-filter ACL (0 internal hits for external roles)',
          '[OK] Golden-set regression: Retrieval Recall@5 94%, Faithfulness 99.2%, ACL leak rate 0%'
        ],
        lineBreakdown: 'Line 3 (`metadata_filter=None`) ignores document access tags and injects confidential text into the prompt. Line 5 forces the model to "never refuse" (compounded by high `temperature=0.8` on line 6), pushing it to fabricate answers whenever evidence is missing.'
      },
      guardrails: {
        prompt: 'Assemble 3 enterprise quality and access-control guardrails for a Vertex AI RAG system.',
        slots: {
          'slot-1': 'Pre-Retrieval Access Isolation (ACL)',
          'slot-2': 'Anti-Hallucination & Refusal Gate',
          'slot-3': 'Pre-Release Quantitative Eval Gate'
        },
        cards: {
          'c-acl': {
            title: 'Mandatory Metadata Pre-Filter at Retrieval (by Role / Tenant)',
            tag: 'ACL',
            detail: 'Exclude unauthorized docs inside Vector Search before they ever reach the prompt',
            wrongReason: 'Access isolation must occur before retrieval to prevent leaks at the source.'
          },
          'c-grounding': {
            title: 'Similarity Threshold + Source Grounding + Explicit Human Escalation',
            tag: 'Grounding',
            detail: 'When no strong evidence exists, state so honestly and route to support instead of guessing prices',
            wrongReason: 'Grounding and explicit refusal are the core defenses against generation hallucination.'
          },
          'c-evals': {
            title: 'Split Golden-Set Evals (Retrieval Recall vs. Faithfulness)',
            tag: 'Quant Eval',
            detail: 'Run regression tests—including ACL penetration probes—on every chunking, prompt, or model change',
            wrongReason: 'Without separate retrieval and generation metrics, you cannot tell whether a release improved or regressed.'
          },
          'c-prompt-secret': {
            title: 'Pass internal docs into the prompt and politely ask the model "not to tell external users"',
            tag: 'Anti-pattern',
            detail: 'Rely on prompt-level secrecy',
            wrongReason: 'Once confidential text enters the prompt, a simple prompt-injection phrasing can extract it verbatim.'
          },
          'c-vibe-check': {
            title: 'Ask 3 casual test questions yourself and ship if the answers look smooth',
            tag: 'Anti-pattern',
            detail: 'Vibe-based testing instead of a golden set',
            wrongReason: 'Ad-hoc spot checks miss long-tail hallucinations and cross-role permission leaks.'
          }
        },
        successLogs: [
          '[GUARDRAILS] Pre-filter ACL + Grounded refusal + Golden-set regression gate enabled'
        ],
        takeaway: 'Whenever a RAG answer goes wrong, first separate "retrieval missed or leaked the wrong chunk" from "generation distorted the context." Lock permissions before retrieval and gate quality with golden evals.'
      },
      defense: {
        predictPrompt: 'Pre-launch prediction: Even with Pre-filter ACL and golden evals in place, where is the biggest security timing-gap risk when Legal reclassifies a previously "public" policy document as "internal confidential"?',
        minReasonLength: 18,
        boundaryOptions: {
          b1: {
            label: 'Stale metadata in the vector index (Index Staleness) continues serving the reclassified document to external users until re-indexed',
            explanation: 'Nailed one of enterprise RAG’s trickiest real-world hazards! Pair index-time ACLs with event-driven metadata sync or a post-retrieval check against the authoritative permission store.'
          },
          b2: {
            label: 'Vector Search only supports English, so renaming files breaks the index',
            explanation: 'Multilingual embeddings handle multiple languages; the real vulnerability is permission-sync lag.'
          },
          b3: {
            label: 'Lowering temperature causes database encryption to fail automatically',
            explanation: 'Temperature only controls token sampling randomness and has nothing to do with encryption.'
          }
        },
        selfCheckPoints: [
          'Is ACL enforced pre-retrieval, with permission-change sync lag accounted for?',
          'Do eval reports track Retrieval Recall and Generation Faithfulness separately?',
          'Are adversarial ACL-extraction probes included in the release test suite?'
        ],
        deployLogs: [
          '[EVAL-GATE] Golden set 150 cases passed | ACL penetration 0/30 leaked | Faithfulness 99.1%'
        ],
        interview: {
          role: 'Principal Applied AI Engineer (L4 Interviewer)',
          question: '"If your production RAG error rate suddenly jumps from 4% to 18%, how do you isolate and diagnose the root cause?"',
          options: {
            q1: {
              label: 'Sample failed cases into two buckets: 1) Retrieval failures (the right chunk missed `top_k`—check chunking, embeddings, filters, or index staleness); 2) Generation failures (the right chunk was present but misread or hallucinated—check prompt conflicts, context noise, or model changes), then validate the fix against the golden eval set.',
              explanation: 'Decoupling retrieval from generation attribution and gating fixes with golden sets is textbook L4 AI engineering.'
            },
            q2: {
              label: 'Immediately swap to a more expensive model and double the prompt length to see if errors drop.',
              explanation: 'If retrieval never fetched the right passage, no bigger model can conjure the right facts out of thin air.'
            },
            q3: {
              label: 'Bump `top_k` from 5 to 100 so nothing can be missed.',
              explanation: 'Stuffing 100 chunks floods the context with noise, hurting both latency/cost and attention accuracy.'
            }
          }
        }
      },
      blueprint: {
        title: 'Enterprise Secure RAG & Split-Eval Pipeline',
        pattern: 'Pre-retrieval ACL pre-filter + permission-change sync + grounding/refusal thresholds + split retrieval/generation golden evals.',
        antiPattern: 'Unfiltered index retrieval relying on prompt wording to hide secrets, shipped without quantitative evals.',
        checklist: [
          'Never allow confidential chunks into an unauthorized user’s prompt context',
          'Track Retrieval Recall, Faithfulness, latency, and cost per query together',
          'Refuse and escalate on low confidence instead of fabricating commitments'
        ],
        references: [
          { label: 'Google Cloud Docs — AI and Machine Learning (Vertex AI)', url: 'https://docs.cloud.google.com/docs/ai-ml' },
          { label: 'Google Cloud Learn — Generative AI Learning Paths', url: 'https://cloud.google.com/learn' }
        ]
      }
    },

    'INC-403': {
      level: 'L4 Capstone',
      title: 'Capstone: Enterprise Agentic Open Lakehouse Go-Live Audit',
      subtitle: 'Unite BigLake, Cloud Run, Vertex AI, and Antigravity guardrails to survive the final concurrency, cost, and security readiness check',
      serviceTags: ['Architecture Center', 'BigLake', 'Vertex AI', 'Antigravity'],
      primer: {
        summary: 'Final readiness audit! Bring together every L0–L4 principle across an enterprise Agentic Open Data Lakehouse (BigLake + Cloud Run + Vertex AI + Antigravity guardrails) and catch 3 critical defects spanning identity, cost, and agent write control.',
        terms: [
          { term: 'BigLake Open Lakehouse', meaning: 'GCP unified cross-cloud data governance architecture enforcing consistent row- and column-level security and query controls.' },
          { term: 'HITL (Human-in-the-Loop)', meaning: 'Mandatory human approval gate before high-risk write-back actions, paired with offline golden evals and canary rollouts.' }
        ],
        tip: 'There are 3 critical landmines hidden across `runtime` (identity), `data_layer` (cost cap), and `agent_control` (write approval)!'
      },
      brief: {
        alertTime: '20:00 UTC+8',
        environment: 'starisle-enterprise-lakehouse (Go-Live Readiness Review)',
        symptom: 'Tomorrow at 9:00 a.m., StarIsle Ops launches its next-generation "Agentic AI Open Data Lakehouse" aligned with the GCP Cloud Architecture Center reference design. The final pre-launch load and security audit caught a lethal combo of misconfigurations!',
        businessImpact: 'Shipping this config as-is would simultaneously trigger runaway query bills, cross-tenant exposure, and unreviewed autonomous writes within the first hour.',
        initialLogs: [
          '[GO-LIVE-AUDIT] Checking 4 pillars: Data Lakehouse, Runtime, Agent Loop, Verification',
          '[FAIL] Lakehouse agent queries raw BigLake tables with no bytes cap & shared owner SA',
          '[FAIL] Autonomous action pipeline executes write-back without approval gate or eval regression'
        ]
      },
      triage: {
        prompt: 'Capstone Audit: Inspect this go-live YAML config, select the 3 fatal lines violating data governance, cost control, and agent safety, and choose the launch-ready fix.',
        lines: [
          'platform: starisle-agentic-lakehouse',
          'runtime:',
          '  service: cloud-run',
          '  service_account: "shared-project-owner@starisle-ops-prod.iam.gserviceaccount.com"',
          '  concurrency: 40',
          '  max_instances: 20',
          'data_layer:',
          '  engine: bigquery_biglake',
          '  maximum_bytes_billed: 0   # 0 = unlimited',
          '  row_level_access_policy: true',
          'agent_control:',
          '  max_steps: 10',
          '  require_human_approval_on_write: false',
          '  golden_eval_gate: true'
        ],
        lineHints: {
          4: 'The runtime uses a shared project-owner service account—one compromise exposes the entire GCP project',
          9: 'BigQuery/BigLake `maximum_bytes_billed` is unlimited (`0`), allowing a single query to drain the monthly budget',
          13: 'Human approval is disabled on agent write-back actions to production systems'
        },
        options: {
          a: {
            label: 'Ship as-is to hit tomorrow’s deadline, then inspect bills and error logs during week one to tighten permissions gradually',
            logOutput: ['[SIM] Go-live disaster: unbounded query burned $1,900 and agent wrote unverified records to prod!'],
            explanation: 'Hard security and budget guardrails can never be "patched after launch"—ten exposed minutes are enough to cause irreversible damage.'
          },
          b: {
            label: 'Fix all three pillars: switch to a dedicated least-privilege SA (paired with BigLake row/column governance), set a sensible `maximum_bytes_billed` cap + dry-run, and enforce HITL approval on high-risk writes while keeping the healthy concurrency caps and golden eval gate intact',
            logOutput: ['[SIM] ALL 4 PILLARS GREEN: Least-privilege SA, bounded BigLake queries, HITL write gate & evals active!'],
            explanation: 'A clean finish! You connected Antigravity guardrails, GCP IAM, Cloud Run capacity math, BigQuery/BigLake governance, and RAG/eval discipline into one production-grade system.'
          },
          c: {
            label: 'Disable `golden_eval_gate` and `row_level_access_policy` to reduce latency',
            logOutput: ['[SIM] Removing row-level policy and eval gate caused immediate cross-tenant leak and regression!'],
            explanation: 'Those two settings were already doing the right job—turning them off dismantles your own defenses.'
          }
        },
        successLogs: [
          '[OK] Runtime identity switched to dedicated least-privilege SA (zero static keys)',
          '[OK] BigLake queries protected by row-level governance + 500MB hard cap; writes gated by HITL approval'
        ],
        lineBreakdown: 'Line 4 uses a shared `project-owner` SA, violating least privilege. Line 9 sets `maximum_bytes_billed: 0`, allowing unbounded lakehouse scans. Line 13 disables human approval on writes so hallucinations can corrupt production state. Meanwhile, lines 5–6, 10, 12, and 14 are solid guardrails—sharp reviews preserve what works while fixing what is broken.'
      },
      guardrails: {
        prompt: 'Capstone Assembly: Map the three end-to-end lifecycle pillars of an enterprise Agentic Open Data Lakehouse to the right components.',
        slots: {
          'slot-1': 'Open Data & Fine-Grained Governance Layer',
          'slot-2': 'Elastic Inference & Bounded Agent Runtime',
          'slot-3': 'Pre-Release & Post-Release Quality Loop'
        },
        cards: {
          'c-biglake': {
            title: 'BigQuery + BigLake (Unified Row/Column ACLs + Byte Caps)',
            tag: 'Data Lakehouse',
            detail: 'Enforce consistent access control and query spend limits across open formats and clouds',
            wrongReason: 'BigQuery and BigLake own unified access and cost governance for the open lakehouse.'
          },
          'c-runtime': {
            title: 'Cloud Run (Private Access) + Vertex AI + Bounded Agent Loop',
            tag: 'Agent Runtime',
            detail: 'Dedicated SA, step/budget limits, and strict separation of read-only vs. approved writes',
            wrongReason: 'Service hosting, model inference, and bounded agent execution belong to the runtime layer.'
          },
          'c-loop': {
            title: 'Layered Verification (Unit/Contract/Browser) + Golden Evals + Flow/Audit Monitoring',
            tag: 'Verification',
            detail: 'Gate every release on quantitative metrics with automated rollback on failure',
            wrongReason: 'Combining pre-release checks with live telemetry closes the end-to-end quality loop.'
          },
          'c-monolith-key': {
            title: 'One omnipotent account + unreviewed auto-writes + no budget cap',
            tag: 'Anti-pattern',
            detail: 'Strip every guardrail to ship faster',
            wrongReason: 'This guarantees simultaneous SLA, FinOps, and security P0 incidents.'
          },
          'c-manual-copy': {
            title: 'Export CSVs daily and email them to paste into an LLM chat',
            tag: 'Anti-pattern',
            detail: 'Bypass data governance with manual file shuffling',
            wrongReason: 'Manual CSV exports do not scale and create unaudited data-leak channels.'
          }
        },
        successLogs: [
          '[GUARDRAILS] All three enterprise Agentic Data Lakehouse lifecycle defenses passed readiness review!'
        ],
        takeaway: 'True L4 engineering never bets everything on a single smarter model—it weaves data governance, cloud infrastructure, bounded agents, and quantitative verification into a system that stays safe even when components fail.'
      },
      defense: {
        predictPrompt: 'Capstone prediction: One month after launch, the system is running smoothly and the team wants to swap the underlying LLM for a faster new model that cuts inference costs by 40%. What is the most disciplined rollout process to prevent silent regressions?',
        minReasonLength: 18,
        boundaryOptions: {
          b1: {
            label: 'Run a full offline golden-set regression comparison (accuracy, tool-call compliance, refusal rate, p95 latency, cost per request); once passing, roll out a 10% canary with automated rollback thresholds',
            explanation: 'That elevates quantitative release discipline across the entire cloud agent platform—shipping on evidence, never on gut feel.'
          },
          b2: {
            label: 'Flip the environment variable to 100% traffic immediately since newer models are always strictly better',
            explanation: 'New models often drift on structured tool-calling schemas or edge-case refusals—an immediate 100% cutover is high risk.'
          },
          b3: {
            label: 'Skip evals whenever a model is 40% cheaper',
            explanation: 'A 40% inference discount is trivial compared to the cost of higher error rates or a security incident.'
          }
        },
        selfCheckPoints: [
          'Does every model, prompt, or chunking change produce a standardized golden-set comparison table?',
          'Are quality, latency, cost, and security compliance measured together instead of a single vanity score?',
          'Are automated rollback criteria defined before starting canary traffic?'
        ],
        deployLogs: [
          '[GO-LIVE] starisle-agentic-lakehouse v1.0 PASSED ALL GATES!',
          '[METRICS] SLA 99.98% | Query Cost within 18% of budget | Security Audit 0 Critical'
        ],
        interview: {
          role: 'VP of Engineering (Final L4 Interviewer)',
          question: '"Final question: What is the core watershed between L3 (using AI to ship working systems) and L4 (independently designing, auditing, and owning enterprise cloud agent systems in production)?"',
          options: {
            q1: {
              label: 'Moving beyond "does it run?" to reading code and cloud configs line by line, enforcing risk boundaries outside the model (sandboxes, IAM, budget caps, layered verification), and proving with reproducible quantitative evidence that the system stays bounded under failures and edge cases.',
              explanation: 'Mission complete! That captures the core philosophy of the entire on-call ops lab—and your strongest engineering moat at L4.'
            },
            q2: {
              label: 'Memorizing every GCP product name and the parameter counts of the latest models.',
              explanation: 'Memorizing trivia won’t help you read incident logs at 3 a.m., pinpoint config defects, or design hard guardrails.'
            },
            q3: {
              label: 'Refusing to use AI and hand-writing every single line of code yourself.',
              explanation: 'L4 means leveraging AI for velocity while maintaining hands-on mastery to read, verify, debug, and guard the whole system.'
            }
          }
        }
      },
      blueprint: {
        title: 'Enterprise Agentic Open Data Lakehouse Blueprint',
        pattern: 'BigQuery/BigLake fine-grained governance + private Cloud Run/Vertex AI + bounded Agent Loop + golden-set quantitative release loop.',
        antiPattern: 'Promoting prototype omnipotent service accounts, uncapped queries, and unreviewed auto-writes straight into production.',
        checklist: [
          'Security: dedicated least-privilege SA, zero static keys, pre-retrieval ACL, HITL write gates',
          'FinOps: bounded token working set, Cloud Run instance caps, BigQuery `maximum_bytes_billed`',
          'Quality: layered Unit/Contract/Browser verification + offline golden evals + canary rollback criteria'
        ],
        references: [
          { label: 'Google Cloud Architecture Center', url: 'https://docs.cloud.google.com/architecture/' },
          { label: 'Antigravity Docs — Learn overview', url: 'https://antigravity.google/docs/learn/' },
          { label: 'Google Cloud Learn — Courses & Certifications', url: 'https://cloud.google.com/learn' }
        ]
      }
    }
  };
});
