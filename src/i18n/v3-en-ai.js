(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.I18N_PACKS = root.CloudAgentOps.I18N_PACKS || {};
    root.CloudAgentOps.I18N_PACKS.v3EnAi = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return {
    modules: {
      'AI-001': {
        trackName: 'Stage 0 | From Machine Learning & Deep Learning to Transformers',
        level: 'AI Basics',
        title: 'ML -> DL -> Transformer: How Do Large Language Models Actually "Grow" Intelligence?',
        subtitle: 'No heavy math derivations: understand tokens, attention mechanisms, and the root cause of hallucinations in 3 minutes',
        firstPrinciple: 'Traditional programming means humans write explicit rules; machine learning gives machines data to discover rules on their own; Transformer-based LLMs use Attention to compare relationships across an entire passage at once and predict the next most likely token with astonishing accuracy.',
        analogy: 'When you read "He walked down to the bank and cast his fishing line into the water," your brain instantly links "bank" with "fishing line" and "water" to know it means a riverbank rather than a financial institution—that dynamic context linking is exactly what Transformer Self-Attention does.',
        coreQuestions: [
          'ML (Machine Learning) -> DL (multi-layer neural networks that learn features automatically) -> LLM (hundreds-of-billions-parameter Transformers pretrained on massive text corpora and fine-tuned for alignment).',
          'Why do LLMs hallucinate? At their core, they are probabilistic next-token predictors: when factual evidence is missing from the context, they still smoothly generate whatever sounds most plausible.',
          '2025-2026 evolution: Reasoning models (Test-Time Compute) think through multiple internal steps before answering, dramatically improving complex problem decomposition.'
        ],
        drill: {
          prompt: '[First-Principles Drill] When you ask about your company\'s internal expense reimbursement policy, why might even the newest frontier reasoning model (e.g., latest Gemini 4 / Claude / GPT) still give a confidently wrong answer?',
          reflectionPrompt: 'Now that you know an LLM predicts the next token from its context, what single habit will you change next time you ask AI a question?',
          options: {
            a: {
              label: 'Because the model does not have enough parameters yet; the next generation will automatically know your internal policies',
              explanation: 'No matter how powerful a model becomes, it cannot read private, unpublished documents out of thin air. Even the strongest model is bounded by the information you put in front of it.'
            },
            b: {
              label: 'Because it can only reason probabilistically from its training data and current context; private facts outside that context are simply invisible to it',
              explanation: 'Spot on! That is the exact reason the field evolved from Prompt Engineering into Context Engineering, RAG, and MCP.'
            },
            c: {
              label: 'Because you forgot to compliment the AI at the beginning of the prompt',
              explanation: 'Flattery cannot substitute for missing factual context.'
            }
          }
        },
        blueprint: {
          takeaway: 'The model supplies language and reasoning power, while you supply factual grounding and boundaries through Context, tools, and verification.',
          pitfall: 'Treating an LLM as an all-knowing live database of every fact in the universe instead of supplying reference material and verification checks.'
        },
        openResources: [
          {
            label: 'Andrej Karpathy: Deep Dive into LLMs (Must-Watch Plain-English Walkthrough)',
            url: 'https://www.youtube.com/watch?v=7xTGNNLPyMI',
            source: 'Karpathy'
          },
          {
            label: '3Blue1Brown: Visual Guide to Transformers',
            url: 'https://www.3blue1brown.com/lessons/gpt',
            source: '3Blue1Brown'
          },
          {
            label: 'Transformer Explainer (Interactive In-Browser Visualization)',
            url: 'https://poloclub.github.io/transformer-explainer/',
            source: 'Georgia Tech'
          }
        ]
      },

      'AI-002': {
        trackName: 'Stage 1 | Prompt Engineering',
        level: 'AI Practice L1',
        title: 'The Essence of Prompt Engineering: Not Magic Spells, Just Clear Specs & Acceptance Criteria',
        subtitle: 'Tired of memorizing dozens of prompt templates? Master these 4 irreducible building blocks for life',
        firstPrinciple: 'A great prompt is not a fancy incantation—it is a low-ambiguity task specification that states: 1. Relevant facts/context, 2. Concrete goal, 3. Output format or examples, and 4. Boundaries plus a safe fallback.',
        analogy: 'Think of onboarding a brilliant new intern on day one: saying "make a report for me" forces them to guess, whereas handing them a past example, the exact problem to solve, and clear guardrails gets you a 90%-ready draft on the first try.',
        coreQuestions: [
          'Modern frontier models no longer need theatrical filler like "take a deep breath, you are a world-class guru with 30 years of experience." What actually moves the needle is clear structure and concrete examples (few-shot prompting).',
          'The reverse-interview trick: too busy to write a long prompt? Tell the AI: "Before producing the output, ask me the 3 most critical clarifying questions." Let the AI help you write the spec.',
          'Give the AI an escape hatch: adding "If information is missing, say you don\'t know and list what is missing" sharply cuts down fabricated answers.'
        ],
        drill: {
          prompt: '[First-Principles Drill] You want AI to plan a 5-day Japan trip tailored to your budget and energy level, but you do not want to spend 10 minutes writing a huge prompt. Which shortcut works best?',
          reflectionPrompt: 'Name one everyday task you can hand to AI this week using the "ask me 3 clarifying questions first" technique:',
          options: {
            a: {
              label: 'Just type "Plan a 5-day trip to Japan" and let it improvise',
              explanation: 'Without city, budget, travel companions, or pacing constraints, the AI can only output a generic tourist checklist.'
            },
            b: {
              label: 'Say: "I\'m going to Tokyo for 5 days on a $1,000 budget and hate waking up early. Before building the itinerary, ask me 3 key questions that will shape the route"',
              explanation: 'High-leverage move! You spend 10 seconds setting core constraints and delegate the detail-gathering interview to the AI.'
            },
            c: {
              label: 'Copy-paste a 2,000-word "Ultimate Travel Master Spell" from the internet without changing a word',
              explanation: 'Bloated, generic templates flood the window with noise. Without your real constraints, the plan will still miss the mark.'
            }
          }
        },
        blueprint: {
          takeaway: 'Skip memorizing prompt spells—combine core constraints, concrete examples, and AI-led clarifying questions for faster, sharper results.',
          pitfall: 'Bookmarking hundreds of prompt templates without ever defining what a good output actually looks like for your task.'
        },
        openResources: [
          {
            label: 'Anthropic Interactive Prompt Engineering Guide',
            url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview',
            source: 'Anthropic'
          },
          {
            label: 'Google Gemini Prompting Strategies',
            url: 'https://ai.google.dev/gemini-api/docs/prompting-strategies',
            source: 'Google'
          },
          {
            label: 'Google Antigravity Learn: Prompting',
            url: 'https://antigravity.google/docs/learn/prompting/',
            source: 'Antigravity'
          }
        ]
      },

      'AI-003': {
        trackName: 'Stage 2 | Context Engineering',
        level: 'AI Practice L2',
        title: 'Context Engineering: Why "What You Show the AI" Matters More Than "How You Ask"',
        subtitle: 'Evolve from one-off chat prompts to dynamically assembling a high-signal workspace',
        firstPrinciple: 'A model\'s context window is a finite, scarce attention budget. The more irrelevant noise you dump into it, the more its attention to critical rules gets diluted (Context Rot / Lost in the Middle).',
        analogy: 'Even on a 10-meter-wide desk, piling up three months of old receipts, scrap paper, and today\'s contract guarantees you will miss a crucial clause. Curating just the 3 pages that matter right now is Context Engineering.',
        coreQuestions: [
          'Four core context operations: Write external memory (Write), retrieve selectively (Select / RAG), periodically summarize and compact (Compress), and isolate distinct tasks in separate windows (Isolate).',
          'Does the AI feel like it is getting dumber in a long thread? Stop arguing in the same chat—summarize confirmed decisions into 10 crisp lines and paste them into a fresh conversation.',
          'Structured project memory files (such as `CLAUDE.md`, `GEMINI.md`, or a concise project spec) save you from re-explaining ground rules every session.'
        ],
        drill: {
          prompt: '[First-Principles Drill] After 80 back-and-forth debugging turns in the same chat window, the AI starts forgetting rules you set at the start and repeatedly reintroducing old bugs. What is the root fix?',
          reflectionPrompt: 'Think of a time an AI seemed to "get dumber" mid-conversation. At what point will you proactively start a fresh thread next time?',
          options: {
            a: {
              label: 'Stay in the same thread and yell in ALL CAPS: "I ALREADY TOLD YOU NOT TO TOUCH THAT!"',
              explanation: 'All the failed attempts and long chat history still fill the window and keep pulling the model\'s attention off course.'
            },
            b: {
              label: 'Distill the confirmed rules and current state into a short summary, then start a clean new thread (or run `/compact`)',
              explanation: 'Exactly right! Clearing historical clutter while keeping a high-signal state snapshot immediately restores the model\'s sharpness.'
            },
            c: {
              label: 'Copy-paste all 500 files from the repository into a single message',
              explanation: 'Dumping hundreds of unrelated files causes severe context dilution and skyrockets token costs.'
            }
          }
        },
        blueprint: {
          takeaway: 'A small, high-signal context beats a giant window stuffed with clutter—master summarizing, isolating, and externalizing memory.',
          pitfall: 'Cramming brainstorming, failed experiments, and unrelated docs into one endless chat until the model loses track of everything.'
        },
        openResources: [
          {
            label: 'Anthropic: Effective Context Engineering for AI Agents',
            url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
            source: 'Anthropic'
          },
          {
            label: 'Google Antigravity Learn: Context & Tokens',
            url: 'https://antigravity.google/docs/learn/context-and-tokens/',
            source: 'Antigravity'
          }
        ]
      },

      'AI-004': {
        trackName: 'Stage 3 | Harness Engineering (Guardrails & Verification)',
        level: 'AI Engineering L3',
        title: 'Harness Engineering: Stop Praying for Good Outputs—Tame AI with Automated Verification Loops',
        subtitle: 'Why wrapping the exact same model in a solid Harness (tests, sandboxes, checkers) can double its reliability',
        firstPrinciple: 'Single-shot AI generation is probabilistic and will inevitably slip up from time to time. A Harness wraps the model in deterministic, automated acceptance checks—tests, type checks, sandboxes, and retry limits—turning probabilistic drafts into reliable outcomes.',
        analogy: 'Think of reins and guardrails (a harness) on a mountain road: you do not need the driver to never drift an inch; you install guardrails and instant feedback markers so any drift gets corrected immediately.',
        coreQuestions: [
          'What goes inside a Harness? Task execution loops, sandboxed permission boundaries, automated verification suites, structured failure feedback, and hard stop conditions (max retries).',
          'Just like this very project\'s automated schedule: when AI generates a new lesson, it must pass `node --test` schema and safety checks before auto-publishing—any failure blocks release. That is a real-world Harness.',
          'Unverified AI output is only a plausible-looking draft; AI paired with a verification loop becomes a shippable engineering system.'
        ],
        drill: {
          prompt: '[First-Principles Drill] You want AI to automatically update an open-source learning website every week without manually reviewing every pull request. What is the single most critical safety mechanism?',
          reflectionPrompt: 'Pick one task you delegate to AI (writing emails, crunching numbers, or coding). What simple automated or quick check can you put around it?',
          options: {
            a: {
              label: 'Write "Please never make a mistake, it must be 100% perfect" ten times in the prompt',
              explanation: 'Polite reminders have zero enforcement power; the model can still drop fields or emit broken links.'
            },
            b: {
              label: 'Build an automated test gate (checking schema, deduplication, XSS safety, and non-empty fields) that only auto-commits when every check passes and aborts on any failure',
              explanation: 'That is the heart of Harness Engineering! Deterministic code gates enforce your quality floor so you can delegate automation safely.'
            },
            c: {
              label: 'Upgrade to the most expensive model so you do not need any tests',
              explanation: 'Even the strongest frontier model has a non-zero error rate; automated systems always require programmatic guardrails.'
            }
          }
        },
        blueprint: {
          takeaway: 'The model sets the ceiling, but the Harness sets the floor and reliability—upgrade verbal reminders into automated verification gates.',
          pitfall: 'Chasing newer models while giving the AI zero executable feedback, leaving yourself to clean up broken outputs by hand every time.'
        },
        openResources: [
          {
            label: 'Anthropic: Building Effective Agents',
            url: 'https://www.anthropic.com/engineering/building-effective-agents',
            source: 'Anthropic'
          },
          {
            label: 'Google Antigravity: Verification & Guardrails',
            url: 'https://antigravity.google/docs/learn/verification-and-guardrails/',
            source: 'Antigravity'
          },
          {
            label: 'OpenAI: Harness engineering: leveraging Codex in an agent-first world (2026-02-11)',
            url: 'https://openai.com/index/harness-engineering/',
            source: 'OpenAI'
          }
        ]
      },

      'AI-005': {
        trackName: 'Stage 4 | MCP (Model Context Protocol)',
        level: 'AI Engineering L3',
        title: 'What Is MCP? The "USB-C Universal Connector" of the AI World',
        subtitle: 'Stop rewriting custom glue code for every app: safely connect any AI to calendars, databases, and GitHub',
        firstPrinciple: 'Connecting M AI models to N external tools normally requires M x N custom integrations. MCP defines a single open protocol that collapses complexity to M + N—build a tool server once, and every MCP-compatible AI can plug right in.',
        analogy: 'Every phone used to ship with its own proprietary charger (the M x N nightmare). Today USB-C (MCP) lets laptops, phones, and headphones all negotiate power and data through one universal port.',
        coreQuestions: [
          'MCP\'s three core primitives: Tools (let AI perform actions), Resources (let AI read external data), and Prompts (reusable workflow templates).',
          'Security golden rule: every connected MCP tool widens the attack surface—always enforce least privilege (start read-only; require human approval or sandbox isolation for writes and deletes).',
          'MCP is not just for developers: hooking up Google Calendar, Notion, Gmail, or local folders lets AI directly streamline everyday life.'
        ],
        drill: {
          prompt: '[First-Principles Drill] You just installed an MCP server that can connect to your company database so AI can analyze weekly revenue trends. Which permission setup is safest?',
          reflectionPrompt: 'If you could plug 2 "USB-C tools (MCP servers)" into your personal AI right now, which two daily or work apps would you connect first?',
          options: {
            a: {
              label: 'Hand it a full Admin account so it never hits a permission error',
              explanation: 'One prompt injection or mistaken DELETE/DROP statement could wipe out the entire database.'
            },
            b: {
              label: 'Grant Read-Only access with strict row limits, blocking all write and delete operations at the database layer',
              explanation: 'Spot on! Analytics never requires write access. Lock risk down at the protocol and permission layer instead of hoping the AI never slips.'
            },
            c: {
              label: 'Paste the database username and password directly into the chat so the AI can log in itself',
              explanation: 'Credentials must be injected securely via environment variables or a secret manager into the MCP server—never exposed inside chat context.'
            }
          }
        },
        blueprint: {
          takeaway: 'MCP standardizes tool connectivity like USB-C—whenever you unlock a new capability, lock down least-privilege permissions first.',
          pitfall: 'Installing 20 MCP servers at once, bloating the context window with tool schemas (burning tokens) while multiplying the blast radius of mistakes.'
        },
        openResources: [
          {
            label: 'Model Context Protocol Official Specification & Docs',
            url: 'https://modelcontextprotocol.io/introduction',
            source: 'MCP Official'
          },
          {
            label: 'MCP Official Reference Servers (GitHub)',
            url: 'https://github.com/modelcontextprotocol/servers',
            source: 'GitHub'
          }
        ]
      },

      'AI-006': {
        trackName: 'Stage 5 | Skills & Workflows',
        level: 'AI Practice L3',
        title: 'Skills: Package the Know-How You Keep Repeating into Plug-and-Play Memory Cards for AI',
        subtitle: 'Turn one-off chats into reusable, shareable, on-demand compounding assets',
        firstPrinciple: 'A Skill is an on-demand bundle of structured SOPs, scripts, and checklists. It stays out of the context window until a matching task arrives, allowing your hard-won personal know-how to compound like reusable code.',
        analogy: 'MCP hands the AI kitchen tools (a skillet and chef\'s knife); a Skill hands it your house recipe and quality checklist (preheat the pan, pull at medium-rare, taste before plating). Together they deliver consistent dishes every time.',
        coreQuestions: [
          'Why not paste every SOP into your global system prompt? Because it will overflow your context window. Skills use Progressive Disclosure: the model scans lightweight descriptions and only loads the full guide when needed.',
          'A strong Skill specifies when to trigger, step-by-step execution, pitfalls to avoid, acceptance criteria, and any reusable helper scripts.',
          'Compounding effect: every time you solve a recurring headache, ask AI to distill the workflow into a Skill—next time, the whole job takes one sentence.'
        ],
        drill: {
          prompt: '[First-Principles Drill] Every time you ask AI to organize receipts and log expenses, you have to re-explain the column format, category rules, and currency conversion logic. What is the most compounding approach?',
          reflectionPrompt: 'Name one task you repeat more than 3 times a month—how much time would turning it into a Skill save you?',
          options: {
            a: {
              label: 'Open a new chat each time and retype the long instructions from memory',
              explanation: 'That is linear busywork with zero compounding—and whenever you forget one rule, the output drifts.'
            },
            b: {
              label: 'Have AI codify the rules, category table, and validation checklist into a dedicated Skill (`SKILL.md`), then invoke that standard whenever new receipts arrive',
              explanation: 'That is the compound snowball in action: turning one-off conversational effort into a permanent, reusable asset.'
            },
            c: {
              label: 'Dump your accounting rules, coding standards, and travel preferences into one giant 50-page file and paste it into every chat',
              explanation: 'Mixing unrelated domains pollutes the context window. Separate, focused Skills loaded on demand work far better.'
            }
          }
        },
        blueprint: {
          takeaway: 'MCP supplies the tools, Skills supply the methodology—saving every solved workflow as a Skill is the most practical way to compound your knowledge.',
          pitfall: 'Writing a Skill like vague prose without clear trigger conditions or concrete completion criteria.'
        },
        openResources: [
          {
            label: 'Anthropic: Agent Skills Open-Source Concepts & Examples',
            url: 'https://github.com/anthropics/skills',
            source: 'GitHub'
          },
          {
            label: 'Anthropic Engineering Blog (Latest Agent Practices)',
            url: 'https://www.anthropic.com/engineering',
            source: 'Anthropic'
          }
        ]
      },

      'AI-007': {
        trackName: 'Stage 6 | AI Agents, Frontier Models & Everyday Practice',
        level: 'AI Practice L4',
        title: 'AI Agents in Real Life: Moving from "Q&A" to "Plan, Execute, Verify, and Report Back"',
        subtitle: 'Combine frontier Gemini 4 / Claude / GPT capabilities to turn AI into a dependable digital teammate',
        firstPrinciple: 'An AI Agent is an autonomous loop (Observe -> Plan -> Act -> Verify) built by combining a strong reasoning model (brain), Context (memory), MCP (hands), Skills (playbook), and a Harness (guardrails & verification).',
        analogy: 'A traditional chatbot is a consultant who only gives advice; an AI Agent is a project assistant who looks up the data, operates the tools, double-checks the work, and hands you a verified result.',
        coreQuestions: [
          'Simple Workflow vs. Autonomous Agent: when the steps are fixed, use a deterministic Workflow (cheaper and more predictable); spin up an Agent loop only when the path is open-ended.',
          'As frontier models (Gemini 4, next-gen Claude, next-gen GPT) grow stronger, human leverage shifts away from memorizing syntax toward setting clear goals, spotting key risks, and designing automated verification.',
          'Three rules for everyday adoption: start with one small friction point (sorting bills, study schedules, digesting long reports) -> dry-run in a read-only safe zone -> hand off to scheduled automation only after it proves stable.'
        ],
        drill: {
          prompt: '[First-Principles Drill] You are designing a scheduled Agent that tracks open-source AI updates every week and updates a learning website automatically. Which architecture keeps it running reliably without breaking the site?',
          reflectionPrompt: 'Describe one small personal or study routine you would love an AI Agent to automate—and how you would verify it did not make a mistake:',
          options: {
            a: {
              label: 'Give it a single prompt to scrape 100 random news articles and directly rewrite the website\'s source code',
              explanation: 'With no curated source allowlist, no fixed data schema, and no test gate, the site will break within a couple of runs.'
            },
            b: {
              label: 'Separate data from code: read only from a curated source list, emit a strict JSON/JS schema, and require all unit tests to pass before auto-deploying',
              explanation: 'That is the exact architecture behind Context Islands 3.0! Confining AI creativity inside a strict data layer and test gate makes automation safe.'
            },
            c: {
              label: 'Send 50 alerts on every update asking a human to hand-edit and manually merge every line of code',
              explanation: 'High-friction manual intervention causes burnout quickly and defeats the point of compounding automation.'
            }
          }
        },
        blueprint: {
          takeaway: 'Production Agent formula = curated sources/tools (MCP) + clear playbook (Skill) + automated verification (Harness) + recurring schedule.',
          pitfall: 'Wiring an unproven autonomous Agent straight into irreversible actions like wire transfers, file deletions, or mass emails.'
        },
        openResources: [
          {
            label: 'Google DeepMind / Gemini Developer Documentation',
            url: 'https://ai.google.dev/gemini-api/docs',
            source: 'Google'
          },
          {
            label: 'Anthropic: Building a Multi-Agent Research System',
            url: 'https://www.anthropic.com/engineering/multi-agent-research-system',
            source: 'Anthropic'
          },
          {
            label: 'GitHub: Awesome AI Agents Open-Source Collection',
            url: 'https://github.com/e2b-dev/awesome-ai-agents',
            source: 'GitHub'
          }
        ]
      },

      'AI-008': {
        trackName: 'Stage 7 | Software Testing Pyramid x AI Evals',
        level: 'AI Verification L3',
        title: 'Be the "Acceptance Officer" Without Writing Every Line of Code: Testing Pyramids & AI Evals',
        subtitle: 'The highest-leverage cross-disciplinary skill of 2026: proving AI outputs actually improved instead of guessing by vibes',
        firstPrinciple: 'Traditional software tests verify deterministic logic (input X always yields Y). AI Evals verify probabilistic quality by running 20-50 real-world test cases against explicit scoring rubrics before and after every prompt or model change.',
        analogy: 'When a restaurant hires a new chef or tweaks a recipe, you do not rely on the owner taking one bite and saying "tastes pretty good." You run a blind scorecard across 10 signature dishes (seasoning, doneness, prep speed) after every change so quality never silently regresses.',
        coreQuestions: [
          'The 3-layer software testing pyramid: Unit Tests (does one function work?), Integration Tests (do modules work together?), and E2E Tests (does a real user flow work end-to-end?).',
          'Three pillars of AI Evals: 1. Deterministic checks (valid JSON, required fields present), 2. A golden dataset (10+ tricky real-world cases that tripped you up before), and 3. LLM-as-a-Judge (a strong model grading outputs against an explicit rubric).',
          'Why complete beginners can excel here: defining "good enough" and brainstorming nasty real-world edge cases relies on domain judgment and common sense, not memorizing syntax.'
        ],
        drill: {
          prompt: '[First-Principles Drill] You built an AI customer-support bot and want to upgrade to a newer model while editing its system prompt. How do you prove the update genuinely improved quality without breaking cases that already worked?',
          reflectionPrompt: 'Imagine designing 3 tricky acceptance test cases for an AI tool that categorizes your monthly expenses. What 3 edge cases would you test?',
          options: {
            a: {
              label: 'Ask it 2 quick questions; if the tone sounds smooth, roll it out to everyone immediately',
              explanation: 'Relying on "vibes" is a classic trap—it easily hides silent regressions in refund rules or security boundaries.'
            },
            b: {
              label: 'Run both the old and new versions against a fixed set of 20 real, tricky customer cases (including edge cases), comparing pass rates and verifying zero policy violations',
              explanation: 'Full marks! Pairing a fixed golden eval set with non-negotiable red-line checks gives every iteration objective evidence.'
            },
            c: {
              label: 'Ask the new model "Do you think you are better than the old version?" and ship if it says yes',
              explanation: 'A model cannot objectively self-certify compliance with your business rules; only external test cases can.'
            }
          }
        },
        blueprint: {
          takeaway: 'Vibes lie, fixed eval suites do not. Even if you never write all the code yourself, learn to design acceptance checklists and edge-case test sets.',
          pitfall: 'Tweaking a prompt until the latest bug disappears without re-running older cases—fixing A while quietly breaking B.'
        },
        openResources: [
          {
            label: 'Anthropic: Demystifying Evals for AI Agents (2026-01-09)',
            url: 'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents',
            source: 'Anthropic'
          },
          {
            label: 'OpenAI Evals Open-Source Framework (GitHub)',
            url: 'https://github.com/openai/evals',
            source: 'GitHub'
          }
        ]
      },

      'AI-009': {
        trackName: 'Stage 8 | 10-Minute Everyday Action Pack (Learning by Doing)',
        level: 'Everyday Practice',
        era: '2026 Hands-On',
        title: 'First Step to Real Impact: Pick One 10-Minute Life Task and Ship Real Value with AI Today',
        subtitle: 'Do not stop at "nodding along while reading": choose one of three zero-friction micro-missions and put your skills to work right now',
        firstPrinciple: 'Passive reading creates an illusion of competence. Applying Prompting, Context, Skills, and Verification to one annoying everyday task today is what wires real intuition—and sparks the joy of continuous iteration.',
        analogy: 'You cannot learn to swim by watching 100 YouTube tutorials. Five minutes in the pool feeling the water hold you up transforms your confidence and curiosity overnight.',
        coreQuestions: [
          'Mission A (Clean messy data): feed 3 expense entries or messy meeting notes to AI, ask for a 4-column table you define, and add one rule: "Mark any missing detail as [TBD]—never guess."',
          'Mission B (Package a personal Skill): take one request you ask AI every week, have AI turn it into a crisp 15-line personal SOP card, and save it in your notes for one-click reuse.',
          'Mission C (Build a 1-page mini tool): ask AI to generate a single-file `index.html` (such as a hydration timer or bill splitter), open it in your browser, and manually test 3 edge inputs (0, negative numbers, huge numbers)!'
        ],
        drill: {
          prompt: '[Applied Check] When you use AI for the first time to build a small everyday web tool (like a bill-splitting calculator), which action teaches you the most while preventing a broken result?',
          reflectionPrompt: 'Pick Mission A, B, or C for a 10-minute experiment today and write down the exact mini-task you will try:',
          options: {
            a: {
              label: 'See that the layout looks sleek and call it done without typing in any test numbers',
              explanation: 'AI-generated UIs often look polished on the surface while crashing the moment you enter decimals or divide by zero.'
            },
            b: {
              label: 'Test 3 edge cases yourself (0 people, decimal amounts, uneven splits), describe any bug clearly for AI to fix, and ask it to explain which line changed in plain English',
              explanation: 'Awesome! In one 10-minute loop you practiced requirements definition, boundary testing, and reading key logic—deliberate practice at its best.'
            },
            c: {
              label: 'Decide you must finish three years of a CS degree before you are qualified to build a mini tool with AI',
              explanation: 'Solving a real everyday annoyance first gives you immediate momentum—and fuels genuine curiosity to learn the underlying principles next!'
            }
          }
        },
        blueprint: {
          takeaway: 'Within 24 hours of learning any new concept, apply it to a 10-minute real-life task and run 3 edge-case checks to lock it in.',
          pitfall: 'Collecting endless tutorials and open-source lists without ever using them to solve a single real problem in your own life.'
        },
        openResources: [
          {
            label: 'Google AI Studio (Free In-Browser Playground for Gemini Models)',
            url: 'https://aistudio.google.com/',
            source: 'Google'
          },
          {
            label: 'Claude.ai (Try Long Context & Interactive Artifacts Mini-Tools)',
            url: 'https://claude.ai/',
            source: 'Anthropic'
          }
        ]
      }
    }
  };
});
