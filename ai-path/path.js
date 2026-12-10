/* AI Starting Point (/ai-path/)
   A five-minute assessment that matches Richards Supply employees to the AI tools to start with.

   ===== EDIT HERE =====
   Everything you're likely to change lives in CONFIG below: the submit endpoint, contacts,
   the score cutoffs for each level, the gate answers, and all tool data (names, descriptions,
   training links, examples by department and by goal, first steps, and "next unlock" copy).
   The logic further down reads from CONFIG; you shouldn't need to touch it for content changes.
*/
(function (root) {
"use strict";

var CONFIG = {
  // POST the result as JSON here when someone finishes (e.g. a Power Automate "When an HTTP
  // request is received" URL that writes to a SharePoint list). Leave "" to skip silently.
  SUBMIT_ENDPOINT: "",

  // Saved progress key in the browser (bump the suffix if the questions change a lot).
  storageKey: "rs-ai-path-v1",

  // "Need access to a tool? Contact IT (Matt Kuehl)."
  itContact: { name: "Matt Kuehl", email: "mattk@richardssupply.com" },

  // AI readiness score (0-100) cutoffs. Below `accelerate` = Launch; below `build` = Accelerate;
  // otherwise Build. Architect is not score-based: it's a manager+ who passes the Retool gate.
  scoreCutoffs: { accelerate: 35, build: 65 },

  // Friendly level names. Internally: launch = Beginner, accelerate = Intermediate,
  // build = Advanced, architect = Admin Advanced. Only the friendly name is ever shown.
  levels: {
    launch:     { name: "Launch",     line: "You're set up to get quick wins fast.",
                  pace: "Start with one small task a day. A few minutes of practice now pays off every week." },
    accelerate: { name: "Accelerate", line: "You're already using AI. Now let's make it a daily habit.",
                  pace: "Pick the two or three tasks you repeat most and hand them to AI every time." },
    build:      { name: "Build",      line: "You're creating tools other people can learn from.",
                  pace: "Turn what works for you into something your team can reuse." },
    architect:  { name: "Architect",  line: "You're shaping how your department works.",
                  pace: "Use AI to make your department's apps smarter, and share what works with other managers." }
  },

  // Gates: which answers qualify. These are enforced in code (see evaluate()).
  gates: {
    // Proton/Pronto is only for sales and some operations roles. Only these people are asked
    // Q4, and only they can get Pronto:
    //   prontoDepts: anyone in these departments (inside sales = solutions specialists,
    //                outside sales = account managers and key accounts)
    //   prontoManagerDepts + prontoManagerLevels: e.g. store managers (Store / Counter + manager or above)
    prontoDepts: ["sales-inside", "sales-outside"],
    prontoManagerDepts: ["store"],
    prontoManagerLevels: ["manager", "director", "executive"],
    // Q4 "Do you use Proton to work customer accounts?" answers that count as yes.
    protonUse: ["daily", "weekly"],
    // Q10 answer that passes the Claude gate (built something AND uses it at least weekly).
    claudeBuilt: ["weekly"],
    // Q11 kinds that count as "built your own artifacts/projects/agents/custom GPTs".
    claudeKinds: ["claude-artifact", "claude-project", "agent", "custom-gpt", "copilot-agent"],
    // Q2 role levels allowed to get Retool AI.
    retoolLevels: ["manager", "director", "executive"],
    // Q12 answers that count as "builds or maintains Retool apps for the department".
    retoolBuild: ["small", "own"]
  },

  // Most advanced first. The primary starting point is the first one they qualify for.
  toolOrder: ["retool", "claude", "pronto", "copilot"],

  tools: {
    copilot: {
      name: "Microsoft Copilot",
      icon: "sparkles",
      training: "/ai/copilot/",
      kind: "Included with Microsoft 365",
      foundationLine: "Your everyday AI in Outlook, Teams, Word and Excel. Everyone at Richards Supply starts here.",
      description: "Copilot is built into your Richards Supply Microsoft 365 account. Use it to write and reply to email, recap Teams meetings and long threads, work in Word and Excel, and find things across your mail and files.",
      examples: {
        dept: {
          "sales-inside":  ["Summarize a long customer email thread in Outlook before you call them back",
                            "Draft a quote follow-up email from your notes, then edit it before you send"],
          "sales-outside": ["Turn your notes from a jobsite visit into a clean recap email",
                            "Catch up on Teams chats from the truck with a one-paragraph summary on your phone"],
          "store":         ["Write a clear counter sign or customer notice in Word in two minutes",
                            "Summarize the week's Teams messages before the Monday huddle"],
          "warehouse":     ["Ask Copilot on your phone to boil a long delivery-change email down to what you need to do",
                            "Draft a quick shortage or damage note to purchasing from a few words"],
          "purchasing":    ["Summarize a vendor's price-increase letter and pull out the effective dates",
                            "Paste two supplier quotes into Excel and have Copilot compare them line by line"],
          "accounting":    ["Have Copilot explain or write an Excel formula for a reconciliation",
                            "Summarize a vendor statement email thread before you call AP"],
          "hr":            ["Draft a job posting or a policy reminder in Word",
                            "Recap a Teams meeting with action items and who owns them"],
          "it":            ["Draft a how-to for a common help-desk request",
                            "Summarize a vendor's release notes into what changes for our users"],
          "leadership":    ["Get a recap of a Teams meeting you missed, with decisions and owners",
                            "Draft a branch-wide announcement, then tune it to sound like you"]
        },
        goal: {
          "emails":    "Draft replies in Outlook with Copilot, then edit before you send",
          "summaries": "Recap Teams meetings and long email threads into decisions and action items",
          "calls":     "Pull together recent emails with a customer before a call so nothing is missed",
          "reports":   "Ask Copilot in Excel to build a pivot table or chart from a report export",
          "find":      "Ask Copilot Chat where the latest price file or vendor email is, across your mail and files",
          "automate":  "Save the prompts you reuse so a weekly task takes one click instead of twenty minutes",
          "build":     "Write the first draft of a checklist or SOP your team keeps asking for"
        },
        "default": ["Summarize a long email thread in seconds",
                    "Draft an email or Teams message, then edit it before you send",
                    "Recap a Teams meeting with action items"]
      },
      steps: {
        launch: [
          { t: "Open Copilot", d: "Open Copilot Chat in Teams or the Microsoft 365 app and make sure you're signed in with your Richards Supply account." },
          { t: "Summarize one thread", d: "Pick the longest email thread in your inbox and ask Copilot to summarize it in five bullets." },
          { t: "Draft one reply", d: "Have Copilot draft a reply to an email you'd normally write by hand. Edit it, check it, then send." }
        ],
        accelerate: [
          { t: "Pick your top task", d: "Choose the one writing or summarizing task you do most and use Copilot for it every day this week." },
          { t: "Save your best prompts", d: "Keep a short list of prompts that work (in OneNote or a Teams chat with yourself) so you can reuse them." },
          { t: "Try a new app", d: "Use Copilot somewhere you haven't yet: a Teams meeting recap, or an Excel pivot from a report export." }
        ],
        "default": [
          { t: "Start the Copilot training", d: "Work through the Copilot section of the AI Training site." },
          { t: "Use it on real work", d: "Hand Copilot one real email, meeting or spreadsheet task every day this week." },
          { t: "Share a win", d: "Show a teammate one prompt that saved you time." }
        ]
      }
    },

    pronto: {
      name: "Pronto",
      icon: "people",
      training: "/ai/pronto/",
      kind: "AI inside Proton CRM",
      foundationLine: "Proton's AI chatbot and agents for account prep, call notes, recommendations and follow-ups.",
      description: "Pronto is the AI chatbot and agent service inside Proton, our CRM. Use it to prep for calls, capture call notes, see product recommendations, and draft follow-ups without leaving the customer's account.",
      examples: {
        dept: {
          "sales-inside":  ["Prep for a call in 30 seconds with account history and recommendations",
                            "Log call notes and have Pronto draft the follow-up email",
                            "See what a customer usually buys but hasn't ordered lately"],
          "sales-outside": ["Walk into a visit knowing the account's recent orders, open quotes and recommended products",
                            "Turn quick visit notes into a call note and follow-up tasks",
                            "Ask which of your accounts have slowed down this quarter"],
          "store":         ["Spot counter accounts whose buying has dropped off, and who to call first",
                            "Look up a contractor's account and suggest add-on items before they come in"],
        },
        goal: {
          "calls":     "Prep for a customer call in 30 seconds with account history and recommendations",
          "emails":    "Send quote follow-ups and check-ins drafted from the account, with the history already pulled in",
          "summaries": "Get a quick summary of an account's recent activity before you reach out",
          "find":      "Ask Pronto for an account's open quotes, recent orders or contacts instead of digging",
          "reports":   "Ask which accounts are down versus last year so you know who to call first"
        },
        "default": ["Prep for a customer call with account history and recommendations",
                    "Capture call notes and draft the follow-up",
                    "See recommended products for an account"]
      },
      steps: {
        "default": [
          { t: "Prep one call with Pronto", d: "Before your next customer call, open the account in Proton and ask Pronto for a summary and recommendations." },
          { t: "Log notes the fast way", d: "After the call, give Pronto your quick notes and let it write the call note and follow-up draft." },
          { t: "Check the recommendations", d: "Compare Pronto's product recommendations with what you know about the customer, and act on one this week." }
        ]
      }
    },

    claude: {
      name: "Claude Team",
      icon: "chat",
      training: "/ai/claude/",
      kind: "For advanced builders",
      foundationLine: "For people who already build reusable AI tools and use them every week.",
      description: "Claude Team is our workspace for advanced users who build things: artifacts, projects and agents that you and your team reuse. You've already built tools you use weekly, so this is where to take them further.",
      note: "Claude can also reach Proton data through our Proton connector (mcp.richardssupply.com), so account data can flow into what you build.",
      examples: {
        dept: {
          "sales-inside":  ["Build a quote-prep project that pulls account data from Proton through our connector"],
          "sales-outside": ["Build a pre-visit briefing artifact that pulls account history from Proton through our connector"],
          "purchasing":    ["Build a vendor price-change review project your buyers can reuse"],
          "accounting":    ["Turn a monthly reconciliation checklist into a reusable Claude project"],
          "it":            ["Build an agent that drafts help-desk answers from our own how-to docs"],
          "leadership":    ["Build a project that turns L10 notes into a weekly recap for your team"]
        },
        goal: {
          "automate": "Turn a repeat process into a Claude project with your instructions and files",
          "build":    "Build an artifact your team can reuse, like a calculator, checklist or quote helper",
          "calls":    "Pull Proton account data into Claude through the Richards Supply Proton connector",
          "reports":  "Analyze a report export and turn it into a reusable artifact"
        },
        "default": ["Move the tools you already use weekly into shared Claude Team projects",
                    "Build an artifact your team can reuse",
                    "Pull Proton account data into Claude through our Proton connector"]
      },
      steps: {
        "default": [
          { t: "Get on Claude Team", d: "Make sure your account is on the Richards Supply Claude Team. If you use Claude on another account, follow the move-your-account guide." },
          { t: "Move one tool in", d: "Rebuild the tool you use most each week as a Claude Team project or artifact, with your instructions and files." },
          { t: "Connect and share", d: "Connect the Proton connector if your tool needs account data, then share it with one teammate and get feedback." }
        ]
      },
      unlock: {
        title: "Claude Team",
        goal: "Build something reusable with AI and use it every week.",
        // Shown by situation:
        once:   "You've tried building something. Next, build one reusable tool (a Copilot agent, a saved project, or a custom GPT) for a task you do every week.",
        few:    "You've already built a few things. Pick one and use it at least weekly for a month.",
        kinds:  "Claude Team is for artifacts, projects, agents or custom GPTs that you built yourself. Build one of those and use it weekly.",
        want:   "You want to automate work or build tools. Start by building one reusable tool for a task you repeat every week.",
        retake: "Once you're using something you built at least weekly, retake this assessment and Claude Team unlocks."
      }
    },

    retool: {
      name: "Retool AI",
      icon: "apps",
      training: "/ai/retool/",
      kind: "For managers who build department apps",
      foundationLine: "AI inside the Retool apps you build and maintain for your department.",
      description: "Retool AI adds AI to the Retool apps you build and own for your department: drafting queries and components faster, and adding AI actions like summarize, classify and draft to your apps and workflows on P21 data.",
      examples: {
        dept: {
          "purchasing":    ["Add an AI step to your purchasing app that flags unusual vendor price changes",
                            "Have Retool AI draft the query for a new open-PO or backorder view"],
          "accounting":    ["Add an AI summary of exceptions to a reconciliation app"],
          "sales-inside":  ["Add an AI-drafted customer update to an order-status app"],
          "sales-outside": ["Add an account briefing panel to a sales app"],
          "store":         ["Add a plain-language summary to a branch inventory app"],
          "warehouse":     ["Add an AI note to a receiving app that explains what's short and why"],
          "it":            ["Use Retool AI to draft queries and components faster in apps you maintain"],
          "leadership":    ["Add an AI summary panel to a department dashboard"]
        },
        goal: {
          "build":    "Build new screens and queries for your department's apps faster with Retool AI",
          "automate": "Add AI actions (summarize, classify, draft) to a Retool workflow on P21 data",
          "reports":  "Add an AI-written summary to a report view so your team sees what changed"
        },
        "default": ["Draft queries and components faster in apps you already own",
                    "Add AI actions like summarize, classify and draft to a Retool workflow",
                    "Add an AI summary to a department dashboard"]
      },
      steps: {
        "default": [
          { t: "Pick one app and one step", d: "Choose an app you own and the one manual step your team complains about most." },
          { t: "Try it in a copy", d: "Use Retool AI on that step in a development copy or branch, not the live app." },
          { t: "Review, then ship", d: "Check the output with a few real records, review it with IT, then publish to your team." }
        ]
      },
      unlock: {
        title: "Retool AI",
        goal: "Build or maintain a Retool app for your department.",
        want:   "You said you want to build tools for your team. Retool AI is for managers who build and maintain their department's Retool apps.",
        how:    "Talk to IT about builder access and a first app for your department.",
        retake: "Once you're building or maintaining an app, retake this assessment and Retool AI unlocks."
      }
    }
  }
};

/* ===== QUESTIONS =====
   type: single | multi | scale | contact. "why" is the small "Why we ask" line.
   showIf: optional function(answers) → false to skip the question. */
var SECTIONS = { A: "Your role", B: "How you work today", C: "Your AI experience", D: "Wrap up" };

var SCALE_NS = { v: "ns", label: "Not sure" };

var QUESTIONS = [
  { id: "dept", section: "A", type: "single", cols: 2,
    title: "Which department are you in?",
    why: "Your department decides which examples you'll see in your results.",
    options: [
      { v: "sales-inside", label: "Sales: Inside", sub: "Solutions specialists" },
      { v: "sales-outside", label: "Sales: Outside", sub: "Account managers, key accounts" },
      { v: "store", label: "Store / Counter" },
      { v: "warehouse", label: "Warehouse / Delivery" },
      { v: "purchasing", label: "Purchasing" },
      { v: "accounting", label: "Accounting / Finance" },
      { v: "hr", label: "HR / Admin" },
      { v: "it", label: "IT / Technology" },
      { v: "leadership", label: "Leadership" }
    ] },
  { id: "level", section: "A", type: "single",
    title: "What's your role level?",
    why: "Some tools are for people who build apps for a whole department.",
    options: [
      { v: "ic", label: "Individual contributor" },
      { v: "lead", label: "Team lead / Supervisor" },
      { v: "manager", label: "Manager" },
      { v: "director", label: "Director" },
      { v: "executive", label: "Executive" }
    ] },
  { id: "branch", section: "A", type: "single", cols: 2,
    title: "Which branch are you based at?",
    why: "So IT can plan training and access by location.",
    options: [
      { v: "10", label: "10 Waco" },
      { v: "20", label: "20 Temple" },
      { v: "30", label: "30 Fort Worth" },
      { v: "corp", label: "Multiple / Corporate" }
    ] },
  { id: "proton", section: "A", type: "single",
    title: "Do you use Proton to work customer accounts?",
    why: "Pronto, Proton's AI, is for sales and store managers who work customer accounts in the CRM.",
    showIf: function (a) { return prontoEligible(a); },
    options: [
      { v: "daily", label: "Daily" },
      { v: "weekly", label: "Weekly" },
      { v: "rarely", label: "Rarely" },
      { v: "never", label: "Never" }
    ] },

  { id: "day", section: "B", type: "multi",
    title: "Where does most of your day go?",
    hint: "Pick all that apply.",
    why: "AI helps most with the work that takes up your time.",
    options: [
      { v: "email", label: "Email" },
      { v: "calls", label: "Customer calls and quotes" },
      { v: "p21", label: "P21 order entry" },
      { v: "reports", label: "Reports and spreadsheets" },
      { v: "meetings", label: "Meetings" },
      { v: "floor", label: "On the floor or in the field" }
    ] },
  { id: "apps", section: "B", type: "multi", cols: 2,
    title: "Which Microsoft 365 apps do you use daily?",
    hint: "Pick all that apply.",
    why: "Copilot works inside these apps, so we'll point you to the ones you already use.",
    options: [
      { v: "outlook", label: "Outlook" },
      { v: "teams", label: "Teams" },
      { v: "word", label: "Word" },
      { v: "excel", label: "Excel" },
      { v: "powerpoint", label: "PowerPoint" },
      { v: "onedrive", label: "OneDrive / SharePoint" },
      { v: "none", label: "None of these daily", exclusive: true }
    ] },
  { id: "goals", section: "B", type: "multi",
    title: "What would you most like AI to take off your plate?",
    hint: "Pick all that apply.",
    why: "We'll match your examples and first steps to these.",
    options: [
      { v: "emails", label: "Writing emails" },
      { v: "summaries", label: "Summarizing meetings and threads" },
      { v: "calls", label: "Prepping for customer calls" },
      { v: "reports", label: "Building reports" },
      { v: "find", label: "Finding information" },
      { v: "automate", label: "Automating a repeat process" },
      { v: "build", label: "Building a tool for my team" }
    ] },

  { id: "freq", section: "C", type: "scale",
    title: "How often do you use any AI tool?",
    hint: "Copilot, ChatGPT, Claude, Gemini, or anything else.",
    why: "This sets the pace of your starting plan.",
    options: [
      { v: 1, label: "Never" },
      { v: 2, label: "I've tried it a few times" },
      { v: 3, label: "A few times a month" },
      { v: 4, label: "Most weeks" },
      { v: 5, label: "Every day" }
    ] },
  { id: "prompt", section: "C", type: "scale",
    title: "How comfortable are you writing a detailed prompt, then refining the result?",
    why: "Good prompts are the biggest difference between OK and great results.",
    options: [
      { v: 1, label: "I haven't tried" },
      { v: 2, label: "I ask simple questions" },
      { v: 3, label: "I add some detail and ask follow-ups" },
      { v: 4, label: "I give context and refine until it's right" },
      { v: 5, label: "I write detailed prompts with examples and formats" }
    ] },
  { id: "built", section: "C", type: "single",
    title: "Have you built something reusable with AI?",
    hint: "For example a saved project, artifact, agent, or custom GPT you come back to.",
    why: "Claude Team is for people who already build and use their own AI tools.",
    options: [
      { v: "none", label: "No" },
      { v: "once", label: "I've tried once" },
      { v: "few", label: "Yes, a few things" },
      { v: "weekly", label: "Yes, and I use them at least weekly" }
    ] },
  { id: "kinds", section: "C", type: "multi", cols: 2,
    title: "What kind of things have you built?",
    hint: "Pick all that apply.",
    why: "Tells us which tool you've been building in.",
    showIf: function (a) { return a.built === "few" || a.built === "weekly"; },
    options: [
      { v: "claude-artifact", label: "Claude artifact" },
      { v: "claude-project", label: "Claude project" },
      { v: "agent", label: "Agent or automation" },
      { v: "custom-gpt", label: "Custom GPT" },
      { v: "copilot-agent", label: "Copilot agent" },
      { v: "other", label: "Something else" }
    ] },
  { id: "retool", section: "C", type: "single",
    title: "Do you build or maintain Retool apps for your department?",
    why: "Retool AI is for managers who build and own their department's apps.",
    options: [
      { v: "no", label: "No" },
      { v: "use", label: "I use them, but don't build" },
      { v: "small", label: "I build small changes" },
      { v: "own", label: "I build and own apps" }
    ] },
  { id: "check", section: "C", type: "scale",
    title: "How confident are you checking AI output for mistakes before you use it?",
    why: "AI can be confidently wrong. Checking its work is part of using it well.",
    options: [
      { v: 1, label: "Not confident" },
      { v: 2, label: "A little" },
      { v: 3, label: "Somewhat" },
      { v: 4, label: "Confident" },
      { v: 5, label: "Very confident: I always verify" }
    ] },
  { id: "contact", section: "D", type: "contact", optional: true,
    title: "Want IT to follow up?",
    hint: "Optional. Add your name and work email so IT can follow up with access and training.",
    why: "Only IT sees this, and only if results are sent to IT." }
];

/* ===== LOGIC ===== */
function has(list, v) { return (list || []).indexOf(v) >= 0; }
function arr(v) { return Array.isArray(v) ? v : []; }

// Sales roles and store managers: the only people who can use Proton / Pronto.
function prontoEligible(a) {
  var G = CONFIG.gates;
  return has(G.prontoDepts, a.dept) || (has(G.prontoManagerDepts, a.dept) && has(G.prontoManagerLevels, a.level));
}

function visibleQuestions(a) {
  return QUESTIONS.filter(function (q) { return !q.showIf || q.showIf(a || {}); });
}

// Scale answers: 1-5, or "ns" (Not sure) which counts as the low end.
function norm5(v) { return typeof v === "number" ? (v - 1) / 4 : 0; }
var BUILT_SCORE = { none: 0, once: 1 / 3, few: 2 / 3, weekly: 1 };

function readinessScore(a) {
  var parts = [norm5(a.freq), norm5(a.prompt), BUILT_SCORE[a.built] || 0, norm5(a.check)];
  var avg = parts.reduce(function (s, x) { return s + x; }, 0) / parts.length;
  return Math.round(avg * 100);
}

function gates(a) {
  var G = CONFIG.gates;
  var manager = has(G.retoolLevels, a.level);
  var builtKinds = arr(a.kinds).some(function (k) { return has(G.claudeKinds, k); });
  return {
    copilot: true,                                            // always
    pronto: prontoEligible(a) && has(G.protonUse, a.proton),  // sales/store manager AND works accounts in Proton
    claude: has(G.claudeBuilt, a.built) && builtKinds,        // built their own AND weekly
    retool: manager && has(G.retoolBuild, a.retool),          // manager+ AND builds/maintains
    _manager: manager,
    _builtKinds: builtKinds
  };
}

function levelFor(score, g) {
  if (g.retool) return "architect";
  if (score >= CONFIG.scoreCutoffs.build) return "build";
  if (score >= CONFIG.scoreCutoffs.accelerate) return "accelerate";
  return "launch";
}

function nextUnlocks(a, g) {
  var out = [];
  var goals = arr(a.goals);
  var wantsToBuild = has(goals, "automate") || has(goals, "build");

  // Claude Team: never recommended without the gate; shown as a goal instead.
  if (!g.claude) {
    var C = CONFIG.tools.claude.unlock, why = null;
    if (a.built === "weekly" && !g._builtKinds) why = C.kinds;
    else if (a.built === "few") why = C.few;
    else if (a.built === "once") why = C.once;
    else if (wantsToBuild) why = C.want;
    if (why) out.push({ tool: "claude", title: C.title, goal: C.goal, why: why, then: C.retake });
  }

  // Retool AI: hidden entirely, except for a manager+ who wants to build department tools.
  if (!g.retool && g._manager && has(goals, "build")) {
    var R = CONFIG.tools.retool.unlock;
    out.push({ tool: "retool", title: R.title, goal: R.goal, why: R.want + " " + R.how, then: R.retake });
  }
  return out;
}

// 2-3 examples: alternate department examples with examples for the goals they picked.
function examplesFor(toolId, a, max) {
  var ex = CONFIG.tools[toolId].examples || {};
  var dept = ((ex.dept || {})[a.dept] || []).slice();
  var goalOrder = (QUESTIONS.filter(function (q) { return q.id === "goals"; })[0].options).map(function (o) { return o.v; });
  var goals = goalOrder.filter(function (v) { return has(a.goals, v) && ex.goal && ex.goal[v]; })
    .map(function (v) { return ex.goal[v]; });
  var out = [];
  function add(s) { if (s && out.indexOf(s) < 0 && out.length < max) out.push(s); }
  for (var i = 0; out.length < max && (i < dept.length || i < goals.length); i++) { add(dept[i]); add(goals[i]); }
  (ex["default"] || []).forEach(add);
  return out;
}

function stepsFor(toolId, level) {
  var s = CONFIG.tools[toolId].steps || {};
  return s[level] || s["default"] || [];
}

function evaluate(a) {
  a = a || {};
  var g = gates(a);
  var score = readinessScore(a);
  var level = levelFor(score, g);
  var qualifying = CONFIG.toolOrder.filter(function (id) { return g[id]; });
  var primary = qualifying[0];
  return {
    score: score,
    level: level,
    levelName: CONFIG.levels[level].name,
    primary: primary,
    also: qualifying.slice(1),
    unlocks: nextUnlocks(a, g),
    examples: examplesFor(primary, a, 3),
    steps: stepsFor(primary, level),
    gates: { copilot: g.copilot, pronto: g.pronto, claude: g.claude, retool: g.retool }
  };
}

var API = { CONFIG: CONFIG, QUESTIONS: QUESTIONS, evaluate: evaluate, visibleQuestions: visibleQuestions, examplesFor: examplesFor };
root.AIPath = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
if (typeof document === "undefined") return;

/* ===== PAGE ===== */
var $ = function (id) { return document.getElementById(id); };
var view = $("view"), bar = $("actionbar"), backBtn = $("back"), nextBtn = $("next");
var state = load();
var advanceTimer = null;

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function load() {
  var s = null;
  try { s = JSON.parse(localStorage.getItem(CONFIG.storageKey) || "null"); } catch (e) { s = null; }
  if (!s || typeof s !== "object" || !s.answers) s = { answers: {}, pos: 0, done: false, submitted: false };
  return s;
}
function save() {
  try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(state)); } catch (e) {}
}
function clearSaved() {
  try { localStorage.removeItem(CONFIG.storageKey); } catch (e) {}
}

var SVG = {
  sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>',
  apps: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 13.5v7M13.5 17h7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
  redo: '<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v5h5"/>',
  launch: '<path d="M7 17L17 7M9 7h8v8"/>',
  accelerate: '<path d="M4.5 17a8 8 0 1 1 15 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13" r="1.4" fill="currentColor"/>',
  build: '<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',
  architect: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'
};
function svg(name, w) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SVG[name] || "") + "</svg>";
}

function toast(msg) {
  var t = $("toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("on"); }, 2200);
}

function setChrome(mode) {
  var inQ = mode === "q";
  $("progress").hidden = !inQ;
  bar.hidden = !inQ;
  document.body.classList.toggle("has-bar", inQ);
}

function show(html, dir, wide) {
  clearTimeout(advanceTimer);
  view.className = "view" + (wide ? " wide" : "");
  view.innerHTML = html;
  void view.offsetWidth;
  view.classList.add(dir === "back" ? "enter-back" : "enter");
  window.scrollTo(0, 0);
  try { view.focus({ preventScroll: true }); } catch (e) { view.focus(); }
}

/* ---------- Intro ---------- */
function renderIntro() {
  setChrome("intro");
  var started = Object.keys(state.answers).length > 0;
  var n = visibleQuestions(state.answers).length;
  show(
    '<section class="intro">' +
      '<p class="eyebrow">Richards Supply · AI Training</p>' +
      "<h1>Find your AI starting point</h1>" +
      '<p class="lede">Answer a few quick questions about your role and how you work. We\'ll tell you which AI tool to start with, and link you straight to the training for it.</p>' +
      '<ul class="meta"><li>About 5 minutes</li><li>' + n + ' questions</li><li>Works on your phone</li></ul>' +
      '<div class="cta">' +
        (state.done
          ? '<button class="btn btn-red" type="button" data-act="results">See your results</button><button class="btn btn-ghost" type="button" data-act="restart">Start over</button>'
          : started
            ? '<button class="btn btn-red" type="button" data-act="resume">Pick up where you left off</button><button class="btn btn-ghost" type="button" data-act="restart">Start over</button>'
            : '<button class="btn btn-red" type="button" data-act="start">Start</button>') +
      "</div>" +
    "</section>" +
    '<div class="get">' +
      "<div><b>Your starting tool</b><span>The one AI tool that fits your work best right now.</span></div>" +
      "<div><b>Examples for your job</b><span>Real Richards Supply tasks you can hand to AI this week.</span></div>" +
      "<div><b>Your first 3 steps</b><span>And a link straight to the training for each tool.</span></div>" +
    "</div>" +
    '<p class="fine">There are no wrong answers and this isn\'t a test. Your answers are saved in this browser so you can pick up later.</p>'
  );
}

/* ---------- Questions ---------- */
function currentList() { return visibleQuestions(state.answers); }

function renderQuestion(dir) {
  var list = currentList();
  if (state.pos >= list.length) state.pos = list.length - 1;
  if (state.pos < 0) state.pos = 0;
  var q = list[state.pos], a = state.answers[q.id];
  setChrome("q");

  $("progressLabel").textContent = "Section " + q.section + " · " + SECTIONS[q.section];
  var pct = Math.round((state.pos / list.length) * 100);
  $("barFill").style.width = Math.max(pct, 3) + "%";
  $("bar").setAttribute("aria-valuenow", String(pct));
  $("abStep").textContent = (state.pos + 1) + " of " + list.length;
  backBtn.textContent = state.pos === 0 ? "Intro" : "Back";
  nextBtn.textContent = q.type === "contact" ? "See my results" : "Next";

  var body = "";
  if (q.type === "single" || q.type === "scale") {
    body = '<div class="opts' + (q.cols === 2 ? " two" : "") + '" role="radiogroup" aria-labelledby="qh">' +
      q.options.map(function (o) {
        return '<button type="button" class="opt" role="radio" aria-checked="' + (a === o.v) + '" data-v="' + esc(o.v) + '">' +
          (q.type === "scale" ? '<span class="num">' + o.v + "</span>" : '<span class="mark"></span>') +
          "<span>" + esc(o.label) + (o.sub ? "<small>" + esc(o.sub) + "</small>" : "") + "</span></button>";
      }).join("") +
      (q.type === "scale" ? '<div class="sep"></div><button type="button" class="opt notsure" role="radio" aria-checked="' + (a === "ns") + '" data-v="ns"><span class="mark"></span><span>' + SCALE_NS.label + "</span></button>" : "") +
      "</div>";
  } else if (q.type === "multi") {
    var sel = arr(a);
    body = '<div class="opts' + (q.cols === 2 ? " two" : "") + '" data-multi role="group" aria-labelledby="qh">' +
      q.options.map(function (o) {
        return '<button type="button" class="opt" aria-pressed="' + has(sel, o.v) + '" data-v="' + esc(o.v) + '"><span class="mark"></span><span>' + esc(o.label) + "</span></button>";
      }).join("") + "</div>";
  } else if (q.type === "contact") {
    var c = a || {};
    body = '<div class="fields">' +
      '<div><label class="lbl" for="cName">Name<span class="optional">optional</span></label><input type="text" id="cName" autocomplete="name" value="' + esc(c.name || "") + '"></div>' +
      '<div><label class="lbl" for="cEmail">Work email<span class="optional">optional</span></label><input type="email" id="cEmail" autocomplete="email" inputmode="email" placeholder="you@richardssupply.com" value="' + esc(c.email || "") + '"><div class="err" id="cErr" hidden></div></div>' +
      "</div>";
  }

  show(
    '<section class="q">' +
      '<p class="eyebrow">Question ' + (state.pos + 1) + "</p>" +
      '<h2 id="qh">' + esc(q.title) + "</h2>" +
      (q.hint ? '<p class="hint">' + esc(q.hint) + "</p>" : "") +
      '<p class="why"><b>Why we ask</b><span>' + esc(q.why) + "</span></p>" +
      body +
    "</section>", dir);
  updateNext();
  save();
}

function answered(q) {
  var a = state.answers[q.id];
  if (q.optional) return true;
  if (q.type === "multi") return arr(a).length > 0;
  return a !== undefined && a !== null && a !== "";
}
function updateNext() {
  var q = currentList()[state.pos];
  nextBtn.disabled = !answered(q);
}

view.addEventListener("click", function (e) {
  var act = e.target.closest("[data-act]");
  if (act) {
    e.preventDefault();
    var k = act.getAttribute("data-act");
    if (k === "start") { state.pos = 0; renderQuestion(); }
    else if (k === "resume") { renderQuestion(); }
    else if (k === "results") { renderResults(); }
    else if (k === "restart" || k === "retake") { state = { answers: {}, pos: 0, done: false, submitted: false }; clearSaved(); if (k === "retake") renderIntro(); else renderQuestion(); }
    else if (k === "copy") copyResults();
    else if (k === "print") window.print();
    return;
  }
  var btn = e.target.closest(".opt");
  if (!btn) return;
  var list = currentList(), q = list[state.pos];
  var raw = btn.getAttribute("data-v");
  var v = q.type === "scale" && raw !== "ns" ? Number(raw) : raw;

  if (q.type === "multi") {
    var sel = arr(state.answers[q.id]).slice();
    var opt = q.options.filter(function (o) { return o.v === v; })[0];
    if (has(sel, v)) sel.splice(sel.indexOf(v), 1);
    else {
      if (opt && opt.exclusive) sel = [];
      else sel = sel.filter(function (x) { var o = q.options.filter(function (oo) { return oo.v === x; })[0]; return !(o && o.exclusive); });
      sel.push(v);
    }
    state.answers[q.id] = sel;
    view.querySelectorAll(".opt").forEach(function (b) { b.setAttribute("aria-pressed", has(sel, b.getAttribute("data-v")) ? "true" : "false"); });
    updateNext(); save();
    return;
  }
  // single / scale: select, then move on
  state.answers[q.id] = v;
  // Changing an answer can hide a later question (e.g. "kinds"); drop answers that no longer apply.
  pruneHidden();
  view.querySelectorAll(".opt").forEach(function (b) { b.setAttribute("aria-checked", b === btn ? "true" : "false"); });
  updateNext(); save();
  clearTimeout(advanceTimer);
  advanceTimer = setTimeout(goNext, 260);
});

view.addEventListener("input", function (e) {
  if (e.target.id !== "cName" && e.target.id !== "cEmail") return;
  state.answers.contact = { name: $("cName").value.trim(), email: $("cEmail").value.trim() };
  $("cErr").hidden = true;
  save();
});
view.addEventListener("keydown", function (e) {
  if (e.key === "Enter" && (e.target.id === "cName" || e.target.id === "cEmail")) { e.preventDefault(); goNext(); }
});

function pruneHidden() {
  var vis = visibleQuestions(state.answers).map(function (q) { return q.id; });
  QUESTIONS.forEach(function (q) { if (vis.indexOf(q.id) < 0) delete state.answers[q.id]; });
}

function goNext() {
  var list = currentList(), q = list[state.pos];
  if (!answered(q)) return;
  if (q.type === "contact") {
    var c = state.answers.contact || {};
    if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) {
      var err = $("cErr"); err.textContent = "That email doesn't look right. Fix it or clear it to skip."; err.hidden = false;
      $("cEmail").focus(); return;
    }
  }
  if (state.pos < list.length - 1) { state.pos++; renderQuestion(); }
  else { state.done = true; save(); renderResults(); }
}
function goBack() {
  if (state.pos === 0) { save(); renderIntro(); return; }
  state.pos--; renderQuestion("back");
}
nextBtn.addEventListener("click", goNext);
backBtn.addEventListener("click", goBack);

/* ---------- Results ---------- */
function labelOf(qid, v) {
  var q = QUESTIONS.filter(function (x) { return x.id === qid; })[0];
  var o = q && q.options && q.options.filter(function (x) { return x.v === v; })[0];
  return o ? o.label : (v === "ns" ? SCALE_NS.label : v);
}

function scoreRing(score) {
  var r = 52, c = 2 * Math.PI * r, off = c * (1 - score / 100);
  return '<div class="score"><svg viewBox="0 0 130 130" role="img" aria-label="AI readiness ' + score + ' out of 100">' +
    '<circle class="trk" cx="65" cy="65" r="' + r + '" fill="none" stroke-width="11"/>' +
    '<circle class="val" cx="65" cy="65" r="' + r + '" fill="none" stroke-width="11" stroke-linecap="round" transform="rotate(-90 65 65)" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '" data-off="' + off.toFixed(1) + '"/>' +
    '<text class="num" x="65" y="72" text-anchor="middle">' + score + '</text><text class="of" x="65" y="92" text-anchor="middle">OF 100</text></svg>' +
    "<p>AI readiness</p></div>";
}

function renderResults() {
  if (!state.done) { renderIntro(); return; }
  setChrome("results");
  var a = state.answers, r = evaluate(a), L = CONFIG.levels[r.level], T = CONFIG.tools[r.primary];
  var firstName = a.contact && a.contact.name ? a.contact.name.split(/\s+/)[0] : "";

  var primaryCard =
    '<article class="card primary"><div class="card-body">' +
      '<div class="tool-h"><div class="tool-ic">' + svg(T.icon) + '</div><div><span class="kind">' + esc(T.kind) + "</span><h3>" + esc(T.name) + "</h3></div></div>" +
      '<p class="tool-desc">' + esc(T.description) + "</p>" +
      '<p class="ex-label">What it can do for you</p>' +
      '<ul class="ex">' + r.examples.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      (T.note ? '<p class="note">' + esc(T.note) + "</p>" : "") +
    "</div>" +
    '<div class="card-foot"><span class="path">hub.richardssupply.com' + esc(T.training) + '</span><a class="btn btn-red go-btn" href="' + esc(T.training) + '">Start training ' + svg("arrow", 2.2) + "</a></div></article>";

  var also = r.also.map(function (id) {
    var t = CONFIG.tools[id];
    return '<article class="card"><div class="card-body"><div class="tool-h"><div class="tool-ic">' + svg(t.icon) + '</div><div><span class="kind">' + esc(t.kind) + "</span><h3>" + esc(t.name) + "</h3></div></div>" +
      "<p>" + esc(t.foundationLine) + "</p>" +
      (t.note ? '<p class="note">' + esc(t.note) + "</p>" : "") +
      '</div><div class="card-foot"><a class="go" href="' + esc(t.training) + '">Training ' + svg("arrow", 2.2) + "</a></div></article>";
  }).join("");

  var unlocks = r.unlocks.map(function (u) {
    var t = CONFIG.tools[u.tool];
    return '<div class="unlock"><div class="tool-ic">' + svg(t.icon) + "</div><div>" +
      "<h3>" + esc(u.title) + "<small>Next unlock</small></h3>" +
      "<p><b>Your goal:</b> " + esc(u.goal) + "</p>" +
      "<p>" + esc(u.why) + "</p>" +
      '<p class="muted">' + esc(u.then) + "</p></div></div>";
  }).join("");

  var steps = r.steps.map(function (s) { return "<li><b>" + esc(s.t) + "</b><span>" + esc(s.d) + "</span></li>"; }).join("");

  show(
    '<section class="res-head">' +
      "<div>" +
        '<p class="eyebrow">' + (firstName ? esc(firstName) + ", here's your plan" : "Your results") + "</p>" +
        "<h1>Your AI Starting Point: <span>" + esc(T.name) + "</span></h1>" +
        '<div class="level"><i>' + svg(r.level, 2) + "</i><b>" + esc(L.name) + "</b><span>Your level</span></div>" +
        '<p class="lede">' + esc(L.line) + " " + esc(L.pace) + "</p>" +
      "</div>" +
      scoreRing(r.score) +
    "</section>" +

    '<section class="sec"><div class="sec-h"><h2>Start here</h2><span>Your primary tool</span></div>' + primaryCard + "</section>" +

    (also ? '<section class="sec"><div class="sec-h"><h2>Also in your toolkit</h2><span>You qualify for these too</span></div><div class="mini">' + also + "</div></section>" : "") +

    (unlocks ? '<section class="sec"><div class="sec-h"><h2>Next unlock</h2><span>Where you can go from here</span></div>' + unlocks + "</section>" : "") +

    '<section class="sec"><div class="sec-h"><h2>Your first 3 steps this week</h2><span>' + esc(T.name) + "</span></div><ol class=\"steps\">" + steps + "</ol></section>" +

    '<div class="actions">' +
      '<button class="btn btn-dark" type="button" data-act="copy">' + svg("copy") + "Copy results</button>" +
      '<button class="btn" type="button" data-act="print">' + svg("print") + "Print / Save as PDF</button>" +
      '<span class="spacer"></span>' +
      '<button class="btn" type="button" data-act="retake">' + svg("redo") + "Retake</button>" +
    "</div>" +
    '<p class="contact">Need access to a tool? Contact IT (<a href="mailto:' + esc(CONFIG.itContact.email) + '?subject=' + encodeURIComponent("AI tool access") + '">' + esc(CONFIG.itContact.name) + "</a>).</p>" +
    '<p class="answered">Based on your answers: ' + esc(labelOf("dept", a.dept)) + " · " + esc(labelOf("level", a.level)) + " · " + esc(labelOf("branch", a.branch)) + ". " +
      '<a href="#" data-act="retake">Change your answers</a>.</p>',
    null, true);

  requestAnimationFrame(function () {
    var ring = view.querySelector(".score .val");
    if (ring) requestAnimationFrame(function () { ring.style.strokeDashoffset = ring.getAttribute("data-off"); });
  });
  submitOnce(r);
}

function resultText() {
  var a = state.answers, r = evaluate(a), T = CONFIG.tools[r.primary], L = CONFIG.levels[r.level];
  var origin = location.origin && location.origin !== "null" ? location.origin : "https://hub.richardssupply.com";
  var lines = [
    "My AI Starting Point: " + T.name,
    "Level: " + L.name + " (AI readiness " + r.score + "/100)",
    L.line,
    "",
    "Start here: " + T.name,
    r.examples.map(function (x) { return "  - " + x; }).join("\n"),
    "  Training: " + origin + T.training
  ];
  if (r.also.length) {
    lines.push("", "Also in my toolkit:");
    r.also.forEach(function (id) { lines.push("  - " + CONFIG.tools[id].name + ": " + origin + CONFIG.tools[id].training); });
  }
  if (r.unlocks.length) {
    lines.push("", "Next unlock:");
    r.unlocks.forEach(function (u) { lines.push("  - " + u.title + ": " + u.goal); });
  }
  lines.push("", "My first 3 steps this week:");
  r.steps.forEach(function (s, i) { lines.push("  " + (i + 1) + ". " + s.t + ": " + s.d); });
  lines.push("", "Need access to a tool? Contact IT (" + CONFIG.itContact.name + ").");
  return lines.join("\n");
}

function copyResults() {
  var text = resultText();
  function fallback() {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    toast(ok ? "Results copied" : "Couldn't copy. Try Print / Save as PDF.");
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { toast("Results copied"); }, fallback);
  } else fallback();
}

function submitOnce(r) {
  if (state.submitted || !CONFIG.SUBMIT_ENDPOINT) return;
  state.submitted = true; save();
  var a = state.answers;
  var payload = {
    submittedAt: new Date().toISOString(),
    name: (a.contact && a.contact.name) || "",
    email: (a.contact && a.contact.email) || "",
    department: a.dept, roleLevel: a.level, branch: a.branch,
    answers: a,
    score: r.score,
    level: r.levelName,
    primary: CONFIG.tools[r.primary].name,
    alsoInToolkit: r.also.map(function (id) { return CONFIG.tools[id].name; }),
    nextUnlocks: r.unlocks.map(function (u) { return u.title; }),
    recommendation: { primary: r.primary, also: r.also, unlocks: r.unlocks.map(function (u) { return u.tool; }) }
  };
  try {
    fetch(CONFIG.SUBMIT_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true })
      .catch(function () {});
  } catch (e) {}
}

/* ---------- Boot ---------- */
$("footHelp").innerHTML = 'Need access to a tool? Contact IT (<a href="mailto:' + esc(CONFIG.itContact.email) + '">' + esc(CONFIG.itContact.name) + "</a>).";
if (/[?&]reset=1/.test(location.search)) {
  clearSaved(); state = load();
  // Drop ?reset=1 so a refresh mid-assessment doesn't wipe the answers again.
  try { history.replaceState(null, "", location.pathname); } catch (e) {}
}
if (state.done) renderResults(); else renderIntro();

})(this);
