// Site settings — edit these, no code changes needed elsewhere.
window.RS_CONFIG = {
  // Paste the Microsoft Forms share links here once the quizzes are imported.
  // Leave blank to show "Quiz link coming soon".
  quizzes: {
    training1: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=BEhP0OK6tk-F7kQstwCdxg2uTa57P49PjpVNhL0qmtdUNDFBTjkwODNXV1U2NlRCU1c3SElCSDRCSS4u",
    training2: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=BEhP0OK6tk-F7kQstwCdxg2uTa57P49PjpVNhL0qmtdUNUg5QjQ3UURTMDNWSk9RS1c4NU0zR1gxUS4u"
  },
  // "Disclose an unapproved tool" buttons. Paste the Microsoft Forms link here.
  // Until it's set, the buttons open a pre-filled email to contacts.email instead.
  disclosureForm: "",
  contacts: {
    policyOwner: "Matt Kuehl, VP of Technology",
    email: "mattk@richardssupply.com",
    helpDesk: "IT Help Desk"
  },
  // Home page banner photo (free Unsplash License photo; artwork shows if it can't load).
  heroImage: "https://images.unsplash.com/photo-1702047094974-a3475a6e37f5",
  // "Skills you'll build" on the home page: course ID + lesson number.
  skills: [
    { label: "The five ground rules", course: "training-1", lesson: 4 },
    { label: "Approved AI tools", course: "training-1", lesson: 5 },
    { label: "Red, Yellow, Green data", course: "training-2", lesson: 3 },
    { label: "Data in the systems you use", course: "training-2", lesson: 2 },
    { label: "Reporting a mistake", course: "training-1", lesson: 7 },
    { label: "Good habits with AI", course: "training-2", lesson: 4 }
  ],
  // Tool sections: each approved tool gets its own page (ai/<id>/) and a link in the left menu.
  // - guides: hand-built pages for that tool (walkthroughs, how-tos). href is relative to /ai/.
  // - Tool courses made in the Training Creator show up on the tool's page automatically
  //   when you pick the tool in the course's "Which tool" setting.
  // - coming: placeholder titles shown as "Coming soon" until the real training exists.
  //   Delete a line once its course or guide is published.
  // To add a tool: copy a block below, then copy ai/claude/index.html to ai/<id>/index.html
  // and change data-tool="claude" to the new id.
  tools: [
    {
      id: "claude", name: "Claude", href: "claude/", icon: "chat", color: "orange", menuIcon: "claude",
      status: "Approved · Claude Team",
      blurb: "Claude is our company AI assistant for writing, research, analysis and building documents. Your account is on the Richards Supply Claude Team workspace, signed in with your work email.",
      guides: [
        { title: "Move your existing Claude account", href: "claude/move-account.html", icon: "swap", color: "orange", minutes: 5, tag: "Start here",
          desc: "Already use Claude on your work email or a personal email? Here are your options and the steps to join the Richards Supply team." }
      ],
      coming: [
        { title: "Getting started with Claude", desc: "Signing in, your first chat, and what Claude is good at." },
        { title: "Projects: keep your work organized", desc: "Set up a project with instructions and files for a job you do every week." },
        { title: "Connecting Microsoft 365", desc: "Let Claude read your Outlook, Teams and SharePoint, and what data is OK to use." }
      ]
    },
    {
      id: "copilot", name: "Microsoft Copilot", href: "copilot/", icon: "sparkles", color: "blue", menuIcon: "copilot",
      status: "Approved · Included with Microsoft 365",
      blurb: "Microsoft Copilot is built into your Microsoft 365 account: Outlook, Teams, Word, Excel and PowerPoint. Sign in with your Richards Supply account to use it.",
      guides: [],
      coming: [
        { title: "Getting started with Copilot Chat", desc: "Where to find Copilot and how to make sure you're signed in with your work account." },
        { title: "Copilot in Outlook", desc: "Summarize long threads and draft replies." },
        { title: "Copilot in Teams meetings", desc: "Recaps, action items and catching up on a meeting you missed." },
        { title: "Copilot in Word, Excel and PowerPoint", desc: "Drafting documents, working with spreadsheets and building slides." },
        { title: "Writing good prompts", desc: "How to ask so you get a useful answer the first time." },
        { title: "What Copilot can see", desc: "How Copilot uses your files and email, and which data is OK to use." }
      ]
    }
  ],
  // Training creator (admin.html): where course content is saved.
  admin: {
    owner: "mattkrichards",
    repo: "ai-training",
    branch: "main",
    contentPath: "ai/content/trainings.json",
    imageDir: "ai/content/images"
  },
  policyVersion: "AI Usage Policy v3 (draft, Nov 2026)"
};
