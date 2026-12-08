(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.I18N_PACKS = root.CloudAgentOps.I18N_PACKS || {};
    root.CloudAgentOps.I18N_PACKS.v3EnCs = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return {
    octalysis: {
      meaning: {
        name: 'Epic Meaning & Calling',
        desc: 'Non-profit open-source co-learning: build your own first-principles mental models and AI toolkit from scratch'
      },
      accomplishment: {
        name: 'Development & Accomplishment',
        desc: 'Skill radar, module badges, and hands-on S/A/B ratings that make real progress visible'
      },
      empowerment: {
        name: 'Empowerment & Instant Feedback',
        desc: 'Interactive first-principles reasoning and architecture drills where every choice immediately shows why'
      },
      ownership: {
        name: 'Ownership & Collection',
        desc: 'Unlock personal knowledge blueprints, save your reflection notes, and export backups anytime'
      },
      social: {
        name: 'Open-Source Co-Learning',
        desc: 'Connect with world-class free open-source curricula and frontier community discussions so you never learn alone'
      },
      scarcity: {
        name: 'Rhythm & Focused Scarcity',
        desc: 'Built-in Pomodoro timer (15/25 min) and daily deliberate practice focus to stay locked on one problem at a time'
      },
      curiosity: {
        name: 'Unpredictability & Frontier Curiosity',
        desc: 'A continuously updated AI frontier radar feed so every return brings fresh discoveries'
      },
      avoidance: {
        name: 'Compounding Streak & Loss Avoidance',
        desc: 'Protect your daily streak and compounding multiplier so your hard-won momentum never resets to zero'
      }
    },

    worlds: {
      'cs-core': {
        badge: 'EVERGREEN · SOLIDIFIED CORE',
        title: 'CS Core Archipelago',
        subtitle: 'Build upward from 0s and 1s, calculus, and data structures: timeless fundamentals that stay valid for decades—master them once, benefit for life.',
        updatePolicy: 'Core principles are solidified (errata fixes and open-source link maintenance only)'
      },
      'ai-frontier': {
        badge: 'ROLLING · CONTINUOUSLY UPDATED',
        title: 'Generative AI Frontier Archipelago',
        subtitle: 'From ML and Transformers to Prompt -> Context -> Harness -> MCP -> Skill -> AI Agent: paired with frontier models and real-world workflows, continuously updated alongside the open-source ecosystem.',
        updatePolicy: 'Maintainers track frontier open-source sources and expand it (GitHub Actions only runs a manually triggered read-only scan)'
      }
    },

    evolutionMeta: {
      cadenceLabel: 'Manually triggered read-only scan (no schedule, no auto-push to main)',
      csPolicy: 'CS Core fundamentals solidified (Evergreen)',
      aiPolicy: 'Generative AI & frontier tooling continuously updated (Rolling, maintainer-curated)'
    },

    radarItems: {
      'RADAR-2026-11-MODELS': {
        topicLabel: 'Frontier Model Evolution',
        title: 'Gemini 4 Generation Multimodal & Long-Horizon Reasoning Models: Tool Calling Becomes Baseline',
        summary: 'As Google DeepMind rolled out Gemini 4 (Argon, Carbon, Hydrogen, Neon) across Sep–Nov 2026, long context, code reasoning, and multi-step tool use became baseline—shifting learning focus to problem decomposition and verification.',
        firstPrincipleHint: 'The faster models evolve, the more valuable unchanging first principles and verification habits become.'
      },
      'RADAR-2026-07-MCP': {
        topicLabel: 'MCP Tool Protocol',
        title: 'MCP Spec Evolves (2026-07-28): Universal Connector for Files, Browsers, Databases, and Cloud Services',
        summary: 'Since its Nov 2024 launch, MCP has matured into a cross-ecosystem protocol for extending AI capabilities while managing security risk with read-only defaults and human-in-the-loop approval boundaries.',
        firstPrincipleHint: 'Standard protocols shrink M x N integration cost to M + N—always lock down least-privilege access before enabling tools.'
      },
      'RADAR-2026-02-HARNESS': {
        topicLabel: 'Harness & Verification Engineering',
        title: 'From Prompts to Harnesses: OpenAI Publishes "Harness Engineering" on Automated Verification Loops',
        summary: 'OpenAI engineering detailed building an agent-first product: the bottleneck is no longer whether the model can write code, but whether the surrounding harness enforces sandboxes, architectural boundaries, and automated feedback loops.',
        firstPrincipleHint: 'Turn expectations for AI from verbal reminders into executable automated test gates.'
      },
      'RADAR-2025-09-CONTEXT': {
        topicLabel: 'Context Engineering',
        title: 'Effective Context Engineering: Compaction, Working-Set Isolation, and Tiered External Memory',
        summary: 'Anthropic engineering highlights that a huge context window is not a license to dump everything in; proactive compaction, subagent isolation, and structured notes dramatically reduce drift and amnesia on long tasks.',
        firstPrincipleHint: 'A small, high signal-to-noise context always beats a giant window stuffed with historical noise.'
      },
      'RADAR-2025-09-SKILLS': {
        topicLabel: 'Skill Packaging',
        title: 'Agent Skills Open-Source Repo Launches: Progressive-Disclosure `SKILL.md` Cards Save Context',
        summary: 'Instead of cramming every instruction into one massive system prompt, teams split workflows into standalone `SKILL.md` cards so agents load details and scripts only when a matching task appears.',
        firstPrincipleHint: 'Anything you repeat more than three times is worth extracting into a standalone Skill for compounding leverage.'
      },
      'RADAR-2025-06-AGENTS': {
        topicLabel: 'AI Agents & Multi-Agent Systems',
        title: 'Multi-Agent Research System Architecture: Coordinator Dispatch, Parallel Subagents, and Verification',
        summary: 'Anthropic documented its multi-agent research system: splitting sprawling work across Explorer, Builder, and Reviewer roles keeps each context window focused and verifiable.',
        firstPrincipleHint: 'Division of labor is fundamentally about isolating context and cross-verifying outputs.'
      }
    },

    modules: {
      'CS-001': {
        trackName: 'Layer 0 | Digital Logic & Computer Hardware',
        level: 'Core L0',
        title: 'Where It All Starts: Why Can Computers Do Anything Using Only 0s and 1s?',
        subtitle: 'Transistor switches -> Logic gates -> Binary addition: understand the physical foundation of the entire digital world',
        firstPrinciple: 'A computer is not magic—it is billions of microscopic electrical switches (ON = 1, OFF = 0) wired into a deterministic machine built from just three basic logic gates: AND, OR, and NOT.',
        analogy: 'Just as Morse code can transmit an entire encyclopedia using only dots and dashes, agreed-upon encoding rules let 0s and 1s represent numbers, text, images, music, and even AI model weights.',
        coreQuestions: [
          'Why do humans use base-10 while computers stick to binary? Noise immunity: distinguishing just two voltage states (high vs. low) makes errors far less likely.',
          '8 bits = 1 Byte, representing 2^8 = 256 distinct states—just enough to encode English characters and symbols.',
          'Every complex computation (including 3D games and large language models) breaks all the way down to combinations and repetitions of logic gates.'
        ],
        drill: {
          prompt: '[First-Principles Drill] Suppose you want to represent 16 distinct signals using the fewest possible light switches (each switch is either ON = 1 or OFF = 0). What is the minimum number of switches you need?',
          reflectionPrompt: 'In one sentence of your own words, what clicked for you today about how 0s and 1s turn into text or images?',
          options: {
            a: {
              label: '16 switches (one dedicated switch per signal)',
              explanation: 'That wastes way too much hardware! Every additional switch multiplies the number of combinations by 2—that is the power of exponential growth.'
            },
            b: {
              label: '4 switches (2 x 2 x 2 x 2 = 16 combinations)',
              explanation: 'Spot on! Each extra bit doubles the number of states you can express (2^4 = 16). That is why binary encodes massive amounts of information with minimal hardware.'
            },
            c: {
              label: '8 switches (because 16 divided by 2 equals 8)',
              explanation: 'Switch combinations grow by multiplication (2^n), not addition or division. Eight switches can already represent 256 states.'
            }
          }
        },
        blueprint: {
          takeaway: 'All information can be encoded as bits, and all logic can be decomposed into AND, OR, and NOT.',
          pitfall: 'Treating computers as a black box and memorizing clicks blindly leaves you helpless when facing garbled text encoding, integer overflow, or precision bugs.'
        },
        openResources: [
          { label: 'Harvard CS50 Lecture 0 (Binary & Abstraction)', url: 'https://cs50.harvard.edu/x/', source: 'Harvard' },
          { label: 'Nand2Tetris (Build a Modern Computer from First Principles)', url: 'https://www.nand2tetris.org/', source: 'Nand2Tetris' },
          { label: 'CrashCourse Computer Science #1-#4', url: 'https://www.youtube.com/playlist?list=PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo', source: 'CrashCourse' }
        ]
      },

      'CS-002': {
        trackName: 'Layer 0 | Digital Logic & Computer Hardware',
        level: 'Core L0',
        title: 'CPU, RAM, Storage & OS: What Actually Happens When You Open a Program?',
        subtitle: 'Grasp the physical trade-off between speed and capacity (the memory hierarchy) through a kitchen workbench analogy',
        firstPrinciple: 'The central tension of computer architecture is "faster means pricier and closer; slower means cheaper and bigger"—which is why computers are layered into CPU cache, RAM, and SSD storage.',
        analogy: 'The CPU is the chef\'s hands, RAM is the prep counter, the SSD is the walk-in fridge, and the Operating System (OS) is the kitchen manager scheduling which dish goes out first and stopping anyone from grabbing someone else\'s ingredients.',
        coreQuestions: [
          'Why does your computer lag when you open too many browser tabs? The prep counter (RAM) fills up, forcing the OS to constantly run back and forth to the fridge (SSD swap).',
          'Why are AI models so hungry for GPU memory (VRAM)? A GPU has thousands of small hands crunching matrices in parallel—the closer the data sits, the faster they run.',
          'Core abstractions provided by the OS: processes, memory isolation, and file systems.'
        ],
        drill: {
          prompt: '[First-Principles Drill] Your program needs to query the exact same 50 MB lookup table 1,000,000 times. Which layer will make it fastest?',
          reflectionPrompt: 'Think back to a time your laptop, phone, or app slowed to a crawl—which layer was likely the bottleneck?',
          options: {
            a: {
              label: 'Re-open and read the file from the SSD every single time it is needed',
              explanation: 'Even though SSDs are much faster than spinning disks, they are still hundreds to thousands of times slower than RAM.'
            },
            b: {
              label: 'Load it into RAM once at startup and run all lookups in memory',
              explanation: 'Correct! That is the first principle of caching and trading space for time—avoid crossing slow I/O boundaries repeatedly.'
            },
            c: {
              label: 'Fetch it over the network from a remote server on every lookup',
              explanation: 'Network round-trips (milliseconds) are millions of times slower than memory access (nanoseconds)!'
            }
          }
        },
        blueprint: {
          takeaway: 'Ninety percent of performance optimization comes down to reducing how often you cross slow boundaries (disk and network).',
          pitfall: 'Ignoring orders-of-magnitude hardware speed gaps and repeatedly hitting disk or remote APIs inside a tight loop.'
        },
        openResources: [
          { label: 'OSTEP: Operating Systems: Three Easy Pieces (Free Open Textbook)', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', source: 'UW-Madison' },
          { label: 'Latency Numbers Every Programmer Should Know (orig. Jeff Dean / Peter Norvig, ~2012 baseline)', url: 'https://gist.github.com/jboner/2841832', source: 'Jeff Dean / jboner' }
        ]
      },

      'CS-003': {
        trackName: 'Layer 1 | Math & Calculus Intuition (No Exam Drills)',
        level: 'Math L1',
        title: 'Calculus Is Really Just Two Ideas: Instantaneous Slope (Derivatives) and Accumulated Area (Integrals)',
        subtitle: 'Skip formula memorization! See why all modern AI training (gradient descent) stands on calculus',
        firstPrinciple: 'Differentiation slices change down to an instant to see which direction changes fastest (slope); integration sums infinitely many tiny slices into a whole. They are inverses of each other.',
        analogy: 'Imagine being dropped blindfolded onto a foggy mountainside trying to reach the lowest valley: you feel with your feet which way slopes downward (derivative / gradient) and step that way—that is literally AI training via gradient descent!',
        coreQuestions: [
          'Your car\'s speedometer ("60 km/h right now") is the derivative of position with respect to time; the odometer ("120 km driven") is the integral of speed over time.',
          'How does AI get smarter? It computes the derivative of its error (loss) function and nudges billions of parameters in the direction that shrinks the error.',
          'Take steps that are too big (high learning rate) and you overshoot and bounce back and forth across the valley; too small and it takes forever to get down.'
        ],
        drill: {
          prompt: '[First-Principles Drill] You are searching in the fog for the lowest point of a valley (minimum error). When you step to the right, you feel the ground sloping uphill (positive slope). What should your next move be?',
          reflectionPrompt: 'Explain "gradient descent" in one everyday sentence to a friend who has never taken calculus:',
          options: {
            a: {
              label: 'Keep charging further right until you cross the mountain peak',
              explanation: 'A positive slope means moving right takes you higher (greater error), pushing you further away from the valley floor.'
            },
            b: {
              label: 'Take a small step in the opposite direction (left), heading downhill',
              explanation: 'Exactly! In math this is written w = w - eta * (slope), where the minus sign means "always walk downhill opposite the slope." That single line is the heartbeat of deep learning.'
            },
            c: {
              label: 'Stand completely still and wait for the fog to clear',
              explanation: 'Standing still never lowers the error—gradient descent works through repeated small probes and corrections.'
            }
          }
        },
        blueprint: {
          takeaway: 'Derivatives reveal local direction (gradient) and integrals capture global accumulation; optimization is walking step by step down the negative gradient.',
          pitfall: 'Treating calculus as an exam subject about memorizing integration formulas instead of seeing it as the language of change and optimization.'
        },
        openResources: [
          { label: '3Blue1Brown: Essence of Calculus (Visual Animation Classic)', url: 'https://www.3blue1brown.com/topics/calculus', source: '3Blue1Brown' },
          { label: 'Khan Academy: Calculus 1 (Free Interactive Practice)', url: 'https://www.khanacademy.org/math/calculus-1', source: 'Khan Academy' }
        ]
      },

      'CS-004': {
        trackName: 'Layer 1 | Math & Calculus Intuition (No Exam Drills)',
        level: 'Math L1',
        title: 'Linear Algebra & Probability: Why Can Text and Images Become "Arrows in Space" (Vectors)?',
        subtitle: 'Once you grasp vector distance and conditional probability, you hold the key to search engines and large language models',
        firstPrinciple: 'Linear algebra encodes anything as a list of numbers (a vector), turning semantic similarity into geometric distance; probability lets systems estimate the most plausible next outcome in an uncertain world.',
        analogy: 'If you plot every dish on a map using three numbers [spiciness, sweetness, price], Mapo Tofu and Kung Pao Chicken land right next to each other while Tiramisu sits far away—that is exactly what AI embeddings do.',
        coreQuestions: [
          'Dot product and cosine similarity measure how closely two arrows point in the same direction—the core engine behind RAG semantic search.',
          'Matrix multiplication rotates, scales, and projects thousands of vectors at once, making it a perfect match for GPU parallel computing.',
          'Conditional probability P(next token | all prior tokens) is the mathematical heart of how language models generate replies.'
        ],
        drill: {
          prompt: '[First-Principles Drill] After converting articles into vector embeddings, why does searching "phone out of battery" still surface an article titled "Best Power Banks", even though they share zero words?',
          reflectionPrompt: 'If you had to turn your favorite books or movies into a 3-dimensional vector, which 3 features would you pick?',
          options: {
            a: {
              label: 'Because developers hand-coded every synonym pair into a massive spreadsheet',
              explanation: 'Manually listing every synonym is endless and still fails to capture nuanced contextual meaning.'
            },
            b: {
              label: 'Because semantically related concepts cluster near each other in vector space, so proximity finds them',
              explanation: 'Spot on! Vectors upgrade literal string matching into semantic-space distance—the secret behind modern search and RAG understanding human intent.'
            },
            c: {
              label: 'Because the computer randomly guessed a few high-traffic web pages',
              explanation: 'Nothing random about it—it computes exact angles or distances between high-dimensional vectors.'
            }
          }
        },
        blueprint: {
          takeaway: 'Vectors turn concepts into computable coordinates; probability turns guesswork into quantifiable confidence distributions.',
          pitfall: 'Assuming vector search is 100% accurate everywhere—exact order IDs or model numbers still need classic keyword matching (hybrid search).'
        },
        openResources: [
          { label: '3Blue1Brown: Essence of Linear Algebra', url: 'https://www.3blue1brown.com/topics/linear-algebra', source: '3Blue1Brown' },
          { label: 'Seeing Theory (Interactive Visual Probability & Statistics)', url: 'https://seeing-theory.brown.edu/', source: 'Brown Univ.' }
        ]
      },

      'CS-005': {
        trackName: 'Layer 2 | Data Structures & Algorithms',
        level: 'DSA L2',
        title: 'The Essence of Data Structures: Arrays, Hash Tables, and Trees Decide Between 1 ms and 10 Minutes',
        subtitle: 'How you arrange data in memory dictates the physical cost of finding, updating, and deleting it',
        firstPrinciple: 'No single data structure is universally best—every choice is a physical trade-off among lookup speed, insertion, deletion, and memory footprint.',
        analogy: 'An array is like numbered theater seats (instant lookup by seat number, but squeezing someone into the middle shifts everyone down); a hash table is like direct numbered lockers (O(1) straight to the door); a tree is like nested folders or a dictionary index (each step eliminates a huge chunk of candidates).',
        coreQuestions: [
          'Array: contiguous memory—blazing O(1) lookup by index, slow O(n) insertion or deletion in the middle.',
          'Hash Table (e.g., Python dict / JS Map): computes a locker number straight from the key for average O(1) lookup.',
          'Tree / B-Tree: the soul of database indexes—finding one record among a billion sorted entries takes only ~30 comparisons!'
        ],
        drill: {
          prompt: '[First-Principles Drill] You have 1,000,000 member accounts and need to check instantly on every login whether an account exists. Which data structure fits best?',
          reflectionPrompt: 'Where in everyday life do you see hash tables or tree-like indexes speeding up lookups?',
          options: {
            a: {
              label: 'An unsorted array scanned from item #1 to item #1,000,000 every time',
              explanation: 'Worst-case requires 1,000,000 checks (O(n))—ten thousand simultaneous logins would bring the server to its knees.'
            },
            b: {
              label: 'A Hash Table (Hash Map / Set) that hashes the account straight to its slot in one hop',
              explanation: 'Bullseye! Hash tables verify membership in average O(1) constant time, virtually independent of total dataset size.'
            },
            c: {
              label: 'One giant plain-text string scanned with full-text search each time',
              explanation: 'Scanning character by character across a giant string is even slower than scanning an array.'
            }
          }
        },
        blueprint: {
          takeaway: 'Pick the right data structure and your code becomes thousands of times faster without clever tricks.',
          pitfall: 'Defaulting to linear scans over lists (and nested loops) regardless of scale, only to watch performance collapse as data grows.'
        },
        openResources: [
          { label: 'VisuAlgo (Interactive Data Structures & Algorithms Visualizations)', url: 'https://visualgo.net/en', source: 'NUS VisuAlgo' },
          { label: 'Hello Algo (Free Open-Source Illustrated Algorithms Book)', url: 'https://www.hello-algo.com/en/', source: 'Hello Algo' }
        ]
      },

      'CS-006': {
        trackName: 'Layer 2 | Data Structures & Algorithms',
        level: 'Algorithms L2',
        title: 'Algorithms & Big-O: Why Can Binary Search Check 4 Billion Items in Just 32 Steps?',
        subtitle: 'Core intuition without grinding LeetCode: divide-and-conquer, decomposition, and growth-rate instinct',
        firstPrinciple: 'Good algorithms are not about showing off—they exploit structure in data to discard the largest possible slice of useless candidates on every step. Big-O tells you how fast the workload explodes when data scales 1,000x.',
        analogy: 'Guessing a number from 1 to 1,000: asking 1, 2, 3... takes up to 1,000 tries (O(n)); guessing the middle each time and hearing "higher" or "lower" halves the space every step and finishes in at most 10 tries (O(log n))!',
        coreQuestions: [
          'O(1) instant < O(log n) halve each step < O(n) check one by one < O(n^2) compare every pair (10x data means 100x time!).',
          'Divide & Conquer: break a big problem into smaller pieces, solve each, and merge (e.g., Merge Sort, map routing).',
          'Dynamic Programming (DP) in plain English: jot down answers to subproblems you already solved in a notebook so you look them up instead of recomputing.'
        ],
        drill: {
          prompt: '[First-Principles Drill] You want to look up a word in a sorted 1,000,000-entry dictionary using binary search (flipping to the middle and discarding half each time). Roughly how many flips does it take at most?',
          reflectionPrompt: 'Beyond dictionaries, how can you use binary search (cutting the suspect space in half each time) to troubleshoot everyday problems like tracking down a system crash?',
          options: {
            a: {
              label: 'About 500,000 flips (checking half the pages on average)',
              explanation: 'That is the average cost of flipping page by page from the start (O(n)), completely wasting the fact that the dictionary is sorted.'
            },
            b: {
              label: 'About 20 flips (since 2^20 is roughly 1,048,576)',
              explanation: 'Right on! Halving the range each flip narrows 1,000,000 entries down to one target in just 20 steps. That is the staggering power of O(log n).'
            },
            c: {
              label: 'About 1,000 flips (the square root)',
              explanation: 'Halving every step gives logarithmic complexity log2(n), which is dramatically faster than square root!'
            }
          }
        },
        blueprint: {
          takeaway: 'Always ask "how much slower does this get at 100x scale?"—then lean on sorting, halving (divide-and-conquer), and memoization (caching) to eliminate redundant work.',
          pitfall: 'Applying binary search without verifying its precondition (like sorted order), resulting in silently wrong answers.'
        },
        openResources: [
          { label: 'Hello Algo: Complexity Analysis & Search/Sort Animations', url: 'https://www.hello-algo.com/en/chapter_computational_complexity/', source: 'Hello Algo' },
          { label: 'MIT 6.006 Introduction to Algorithms (OpenCourseWare)', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', source: 'MIT OCW' }
        ]
      },

      'CS-007': {
        trackName: 'Layer 3 | Programming Thinking, Networking & Software Foundations',
        level: 'Systems L2',
        title: 'Forgot Your Syntax? Every Programming Language Is Just Four Ideas: State, Branching, Loops, and Abstraction',
        subtitle: 'Drop syntax-memorization anxiety! See the single shared skeleton behind Python, Java, and JavaScript',
        firstPrinciple: 'Programming syntax is just dialect. Underneath, all software is built from four blocks: variables (remembering state), conditionals (making decisions), loops (repeating automatically), and functions (packaging steps under a clean name).',
        analogy: 'Forgetting Python or Java syntax is completely normal—like forgetting French vocabulary while still knowing how "subject + verb + object" works. In the AI era you can look up or generate syntax, but problem decomposition and verification must live in your head.',
        coreQuestions: [
          'State (Variables & Data): what facts does the program keep track of?',
          'Branching (If/Else) & Loops (For/While): what happens under each condition, and when does repetition stop?',
          'Abstraction (Functions & Modules): hide messy internals inside a black box and expose only clean inputs and outputs.'
        ],
        drill: {
          prompt: '[First-Principles Drill] You learned Python years ago and forgot the syntax, and now you want AI to write a script that automatically moves screenshots older than 30 days into an archive folder. Which step can you least afford to skip?',
          reflectionPrompt: 'Pick one small repetitive annoyance in your daily life and break it down into "Input -> Condition -> Action":',
          options: {
            a: {
              label: 'Spend three months memorizing the entire Python standard library before writing a line',
              explanation: 'Rote syntax memorization is the fastest path to burnout. Specifying the task clearly and learning by reading and running real scripts sticks far better.'
            },
            b: {
              label: 'Clearly specify the input folder, filter rule (images older than 30 days), safe action (move, not delete), and dry-run check—then read the key conditional lines AI generates',
              explanation: 'Exactly! Syntax is searchable, but defining edge cases and safety checks (like dry-running before touching files) is the essence of engineering thinking.'
            },
            c: {
              label: 'Copy-paste and run the AI-generated script immediately and see what happens',
              explanation: 'Running file operations blindly risks wiping important files. Always read the conditions and target paths first.'
            }
          }
        },
        blueprint: {
          takeaway: 'Forgetting syntax is nothing to be ashamed of—master state, conditionals, loops, abstraction, and boundary checks to collaborate fluently across any language and AI tool.',
          pitfall: 'Getting trapped in "I cannot build anything until I finish an entire syntax textbook" and never moving past Hello World.'
        },
        openResources: [
          { label: 'MIT Missing Semester (The Practical CS Tooling Course)', url: 'https://missing.csail.mit.edu/', source: 'MIT' },
          { label: 'CS50P: Introduction to Programming with Python', url: 'https://cs50.harvard.edu/python/', source: 'Harvard' }
        ]
      },

      'CS-008': {
        trackName: 'Layer 3 | Programming Thinking, Networking & Software Foundations',
        level: 'Systems L2',
        title: 'Networking, HTTP, APIs & Git: The Shared Language Connecting Modern Software and AI Tools',
        subtitle: 'Opening a webpage, calling an AI API, and pushing to GitHub all run on the same postal system',
        firstPrinciple: 'Networking ships layered packets (TCP/IP), HTTP/APIs act as standardized order tickets (Request -> Response, typically in JSON), and Git is a time-machine snapshot tree for your project.',
        analogy: 'An API is like a restaurant menu: you (the client) write a JSON order (GET/POST) and hand it to the waiter (HTTP); the kitchen (server or AI model) cooks it and returns a JSON dish—neither side needs to know the other\'s internal wiring.',
        coreQuestions: [
          'DNS translates a domain name (github.com) into a street address (IP), while HTTPS wraps the envelope in encryption against eavesdropping.',
          'Status code intuition: 200 OK, 400 bad order, 401/403 missing credentials, 429 ordering too fast (rate-limited), 500 kitchen on fire.',
          'A Git commit does not just store diffs—it captures a rewindable snapshot of your entire project, forming the foundation for automated AI schedules and safe rollbacks.'
        ],
        drill: {
          prompt: '[First-Principles Drill] You call an external AI API and get back HTTP status `429 Too Many Requests`. Where is the problem?',
          reflectionPrompt: 'Next time a website or AI tool throws 401, 404, 429, or 500, how will you immediately tell which side the issue is on?',
          options: {
            a: {
              label: 'Your API key is mistyped or expired',
              explanation: 'Authentication or permission failures return 401 Unauthorized or 403 Forbidden.'
            },
            b: {
              label: 'You sent too many requests in a short window and hit the rate limit—back off and retry',
              explanation: 'Correct! 4xx indicates a client-side issue, and 429 specifically means rate limit exceeded. Adding exponential backoff and caching handles it cleanly.'
            },
            c: {
              label: 'A hard drive died in the provider\'s data center',
              explanation: 'Server-side internal failures return 5xx codes (such as 500, 502, or 503).'
            }
          }
        },
        blueprint: {
          takeaway: 'Once you understand HTTP requests/responses, JSON payloads, and Git snapshots, you hold an all-access pass to wire together any open-source tool or AI API.',
          pitfall: 'Hardcoding API keys in public frontend code and pushing to GitHub—automated bots will find and drain your quota within seconds.'
        },
        openResources: [
          { label: 'MDN Web Docs: Overview of HTTP (Authoritative Open Reference)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview', source: 'MDN' },
          { label: 'Learn Git Branching (Interactive Visual Git Game)', url: 'https://learngitbranching.js.org/', source: 'Open Source' }
        ]
      },

      'CS-009': {
        trackName: 'Layer 1 | Math & Calculus Intuition (No Exam Drills)',
        level: 'Discrete L2',
        title: 'Discrete Math & Graph Intuition: Why Are Maps, Social Networks, and Knowledge Graphs All Just Nodes and Edges?',
        subtitle: 'The notoriously tough CS required course in plain English: sets, Boolean logic, and graphs made clear',
        firstPrinciple: 'Discrete math studies distinct, countable objects: abstract the world into vertices (nodes) and edges (relationships) to form a Graph, and unified algorithms can solve navigation, recommendations, dependency ordering, and AI knowledge graphs.',
        analogy: 'A metro transit map is literally a Graph: every station is a node, each track segment is an edge, and travel time between stations is the edge weight. When Google Maps finds your fastest route, it is computing a shortest path on a graph!',
        coreQuestions: [
          'Sets and Boolean logic (AND / OR / NOT) power database filters, permission intersections, and allowlists.',
          'Directed Acyclic Graphs (DAGs) determine course prerequisites, CI/CD pipelines, and deadlock-free multi-agent workflows.',
          'BFS (ripple outward layer by layer to find fewest hops) vs. DFS (dive all the way down before backtracking to explore every possible path).'
        ],
        drill: {
          prompt: '[First-Principles Drill] In a social network, you want to find the fewest degrees of introduction (minimum hops) between you and a target person. Which traversal strategy should you use?',
          reflectionPrompt: 'Think of a problem in your life or work that you could untangle by drawing it as nodes and edges (a graph):',
          options: {
            a: {
              label: 'Pick one friend and follow a chain 50 people deep until a dead end before trying anyone else (DFS)',
              explanation: 'DFS can wander down a long detour before stumbling onto the target, so it cannot guarantee the first path found has the fewest hops.'
            },
            b: {
              label: 'Check all 1st-degree friends first, then all 2nd-degree friends, expanding outward like ripples on water (BFS)',
              explanation: 'Spot on! In an unweighted graph, BFS expands in concentric rings, guaranteeing the very first time you hit the target is the shortest path (fewest hops).'
            },
            c: {
              label: 'Pick random accounts and ask around',
              explanation: 'Random sampling wastes work checking the same people twice and may miss a connected target entirely.'
            }
          }
        },
        blueprint: {
          takeaway: 'Whenever relationships get tangled (dependencies, permissions, routes, recommendations), draw them as nodes and edges: use BFS for fewest steps and DFS to explore all possibilities.',
          pitfall: 'Forgetting to track a Visited Set—hit a cycle (A connects to B and B loops back to A) and your program hangs in an infinite loop.'
        },
        openResources: [
          { label: 'MIT 6.042J Mathematics for Computer Science (Classic Discrete Math OCW)', url: 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/', source: 'MIT OCW' },
          { label: 'VisuAlgo: Graph Traversal & Shortest Path Animations', url: 'https://visualgo.net/en/graphds', source: 'NUS VisuAlgo' }
        ]
      },

      'CS-010': {
        trackName: 'Layer 3 | Programming Thinking, Networking & Software Foundations',
        level: 'Databases L2',
        title: 'Databases & SQL Under the Hood: Why Does a Power Outage Mid-Transfer Never Make Your Money Vanish?',
        subtitle: 'Understand relational tables, B-Tree indexes, and ACID transaction guardrails in one sitting',
        firstPrinciple: 'A database is not a giant spreadsheet—it is a system designed for concurrent reads/writes and sudden power failures, using ACID transactions to preserve consistency and B-Tree indexes to answer queries over billions of rows in milliseconds.',
        analogy: 'Transferring $1,000 to a friend takes two steps: debit $1,000 from you and credit $1,000 to them. ACID Atomicity works like a tamper-evident vault seal: either both steps commit together, or a power outage rolls everything back cleanly—never half-done!',
        coreQuestions: [
          'The four SQL operations (CRUD): SELECT to read, INSERT to add, UPDATE to modify, DELETE to remove (forgetting WHERE on UPDATE/DELETE is a classic disaster).',
          'Indexes work like a book\'s table of contents: lookups get 100x faster, but every insert must also update the index—so do not slap an index on every column blindly.',
          'ACID in four words: Atomicity (all or nothing), Consistency, Isolation (no overselling during ticket rushes), and Durability (logged to disk so power loss cannot erase commits).'
        ],
        drill: {
          prompt: '[First-Principles Drill] One concert ticket remains and two buyers click "Checkout" in the exact same millisecond. Without database transaction isolation or locking, what is most likely to happen?',
          reflectionPrompt: 'What other everyday systems (train tickets, warehouse inventory, loyalty points) critically depend on database atomicity and oversell protection?',
          options: {
            a: {
              label: 'Both read "1 ticket left", both get charged, and the same seat is oversold to two people',
              explanation: 'A textbook race condition! You need transaction isolation, conditional atomic updates, or row-level locks so only one buyer can decrement inventory at a time.'
            },
            b: {
              label: 'The database automatically splits the ticket into two half-tickets',
              explanation: 'The code simply executes "read 1 -> write 0" twice, overwriting each other and causing an oversell.'
            },
            c: {
              label: 'The network automatically shuts down one buyer\'s computer',
              explanation: 'Networks only shuttle packets; concurrency correctness must be enforced by database and backend transaction guardrails.'
            }
          }
        },
        blueprint: {
          takeaway: 'Wrap any operation involving money, quotas, or inventory inside a database transaction, and index wisely to avoid full-table scans.',
          pitfall: 'Tracking inventory in plain files or unlocked in-memory variables—the moment traffic spikes, overselling and corrupted half-writes appear.'
        },
        openResources: [
          { label: 'SQLBolt (Free Interactive SQL Tutorial & Exercises)', url: 'https://sqlbolt.com/', source: 'SQLBolt' },
          { label: 'CMU 15-445 Database Systems (World-Class Free Database Course)', url: 'https://15445.courses.cs.cmu.edu/', source: 'CMU' }
        ]
      },

      'CS-011': {
        trackName: 'Layer 2 | Data Structures & Algorithms',
        level: 'Problem-Solving L3',
        title: '6 Core LeetCode Patterns x APCS Code Tracing: What Are Coding Tests Actually Testing?',
        subtitle: 'Skip memorizing 300 problems! Use first principles to decode coding interviews, APCS concept questions, and AI-era code review',
        firstPrinciple: 'APCS concept questions test tracing program state step by step by hand, while LeetCode tests six recurring patterns that turn brute-force O(n^2) into O(n) or O(n log n). Knowing these patterns lets you spot slow or buggy AI-generated code at a glance.',
        analogy: 'Just like learning chess without memorizing 100,000 full games, you learn recurring motifs: need to find a matching pair -> Hash Table; sorted range -> Two Pointers or Binary Search; contiguous subarray -> Sliding Window.',
        coreQuestions: [
          'The 6 high-frequency LeetCode patterns: 1. Hash Table pair lookup (Two Sum) 2. Two Pointers 3. Sliding Window (contiguous ranges) 4. Binary Search (monotonic conditions) 5. Tree/Graph BFS & DFS 6. Dynamic Programming (caching computed subproblems).',
          'Core skill for APCS concept questions: trace variable values line by line on paper—the exact same skill you use today to debug AI-generated code!',
          '2026 practical reality: unless you are targeting specific big-tech whiteboard interviews, grinding hundreds of problems is overkill. Mastering the 6 patterns plus reading and verifying AI code gives the highest ROI.'
        ],
        drill: {
          prompt: '[Classic LeetCode #1 Two Sum Intuition] Given a list of 100,000 product prices, find two items that sum to exactly $1,000. Which change slashes comparisons from 10 billion down to 100,000?',
          reflectionPrompt: 'Now that you see how a hash table remembers past values (trading space for time), what does this have in common with how you take notes or build personal indexes?',
          options: {
            a: {
              label: 'Use nested loops to add every item with every other item (O(n^2))',
              explanation: '100,000 x 100,000 = 10 billion checks—instant freeze and Time Limit Exceeded (TLE)!'
            },
            b: {
              label: 'Walk the list once, storing seen prices in a Hash Table and checking in O(1) whether (1000 - current price) has appeared (O(n))',
              explanation: 'Brilliant! That is the signature space-for-time insight of LeetCode #1: use a hash table to remember the past and solve it in a single pass.'
            },
            c: {
              label: 'Ask the user to add every pair by hand with a calculator',
              explanation: 'The whole point of algorithms is turning humanly impossible workloads into millisecond computations via smart structure.'
            }
          }
        },
        blueprint: {
          takeaway: 'Master the 6 core patterns and line-by-line state tracing to handle APCS concepts, interview fundamentals, and AI code review all at once.',
          pitfall: 'Memorizing LeetCode solutions before understanding underlying data structures—the moment a prompt is reframed slightly, you get completely stuck.'
        },
        openResources: [
          { label: 'NeetCode Roadmap (Clean Free LeetCode Pattern Map)', url: 'https://neetcode.io/roadmap', source: 'NeetCode' },
          { label: 'APCS Official Website & Sample Problems (Taiwan CS Placement Exam)', url: 'https://apcs.csie.ntnu.edu.tw/', source: 'APCS Official' },
          { label: 'Hello Algo: Algorithmic Problem-Solving Overview', url: 'https://www.hello-algo.com/en/', source: 'Hello Algo' }
        ]
      }
    }
  };
});
