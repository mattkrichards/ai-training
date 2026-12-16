# Richards Supply — AI Training Site

## Hub landing page (`/`)

Live at **https://hub.richardssupply.com/**. The root `index.html` is a start page with tabs (AI, RX, Team Tools) and a tile for each site under its tab.

- **Tabs**: AI, RX and Team Tools, each with its own tiles. Link straight to a tab with `?tab=ai`, `?tab=rx` or `?tab=team`; the page also remembers the last tab opened in that browser.
- **Add or change a tile**: edit the `TABS` list near the bottom of `index.html` on GitHub. Copy a tile block inside the right tab and set `title`, `href`, `desc`, `icon` (`graduation`, `book`, `swap`, `pencil`, `calendar`, `play`, `gauge`, `link`, or `rx`) and optional `rx: true` for the Richards Xpress look. Copy a whole tab block to add a tab.
- Old links of the form `hub.richardssupply.com/#…` still forward to the AI Training site.
- Uses the RS logo from `brand/richards-supply/` and the RS red (#AB2C24).

Static site (plain HTML/CSS/JS, no build step) for the two required AI trainings:

| Page | What it is |
| --- | --- |
| `ai/index.html` | My courses: core and tool courses with each employee's progress |
| `ai/course.html?id=…` | Course player: outline, lessons, quiz step (built from the content file) |
| `ai/admin.html` | **Training Creator**: create and edit courses, lessons, content blocks, and images |
| `ai/content/trainings.json` | All course content (edited through the Training Creator) |
| `ai/content/images/` | Images uploaded in the Training Creator |
| `ai/reference.html` | One-page quick reference (prints cleanly) |
| `ai/migration.html` | Migration plan: moving personal AI accounts into company accounts (links to the Claude walkthrough) |
| `ai/training-1.html`, `training-2.html` | Old links; they forward to the course player |
| `ai/assets/config.js` | Disclosure form link, contacts, and Training Creator repo settings |
| `forms/` | Word file for Microsoft Forms Quick Import (disclosure form) |

## Tool sections (`/ai/claude/`, `/ai/copilot/`)

Each approved AI tool has its own page in the AI Training site, with a link under **Tools** in the left menu and a card in **Tool training** on the home page.

| Path | What it is |
| --- | --- |
| `ai/claude/` | Claude page: guides, Claude tool courses, and "Coming soon" placeholders |
| `ai/claude/move-account.html` | Walkthrough: moving an existing Claude account (work email, personal email, or new) onto the Richards Supply Claude Team. Link straight to a path with `?path=work`, `?path=personal` or `?path=new` |
| `ai/claude/chatgpt.html` | Walkthrough: moving from a personal ChatGPT account to Claude. Asks yes/no questions (custom instructions, custom GPTs, projects, work in progress, connected apps) and only shows the steps that apply. Screens are `<section class="scr">` blocks; answer buttons use `data-go`, steps use `data-next`. Link straight to a screen with `?s=<id>` |
| `ai/copilot/` | Microsoft Copilot page (placeholders for now) |
| `ai/pronto/` | Pronto (Proton CRM AI) page (placeholders for now) |
| `ai/retool/` | Retool AI page (placeholders for now) |

**Everything on a tool page comes from `tools` in `ai/assets/config.js`**: name, approval status, blurb, `guides` (hand-built pages like the walkthrough) and `coming` (placeholder titles). Delete a `coming` line once the real training is published.

**Adding a training to a tool**: in the Training Creator, make a course, set **Course type** to *Tool training*, then pick the tool under **Which tool**. Once published it shows on that tool's page.

**Adding a tool**: copy a block in `tools`, then copy `ai/claude/index.html` to `ai/<id>/index.html` and change `data-tool="claude"` to the new id. Pages in these subfolders use `<base href="/ai/">`, so their links are written relative to `/ai/`.

## AI Starting Point (`/ai-path/`)

Live at **https://hub.richardssupply.com/ai-path/**. A five-minute, one-question-per-screen assessment (13–14 questions) that matches each employee to the AI tools to start with and links to the training for each. Tile under the **AI** tab on the hub; linked from the AI Training home page (hero button, Resources card) and the left menu ("Find your starting point").

| File | What it is |
| --- | --- |
| `ai-path/index.html` | Page shell: RS header with progress bar, bottom Back/Next bar |
| `ai-path/path.js` | **`CONFIG` at the top**: `SUBMIT_ENDPOINT`, IT contact, score cutoffs, level names and lines, gate answers, and all tool data (names, descriptions, training links, examples by department and by goal, first steps, "next unlock" copy). Questions are in `QUESTIONS` just below |
| `ai-path/path.css` | Styling (same RS look as the hub landing page) |

**Tools and gates** (enforced in `evaluate()`, not just copy):
- **Microsoft Copilot**: always recommended.
- **Pronto**: only for Sales: Inside (solutions specialists), Sales: Outside (account managers, key accounts), and Store / Counter at manager level or above (store managers); everyone else isn't asked Q4. Then only if Q4 (Proton to work customer accounts) is Daily or Weekly. Set in `gates.prontoDepts`, `prontoManagerDepts`, `prontoManagerLevels`, `protonUse`.
- **Claude Team**: only if Q10 is "Yes, and I use them at least weekly" **and** Q11 includes a Claude artifact, Claude project, agent, custom GPT or Copilot agent. "Tried once", "a few things", or wanting to build shows it as a **Next unlock** instead.
- **Retool AI**: only if role level is Manager, Director or Executive **and** Q12 is "I build small changes" or "I build and own apps". Otherwise hidden, except a manager+ who picked "Building a tool for my team" sees it as a Next unlock.
- Primary = the most advanced tool they qualify for (Retool AI → Claude Team → Pronto → Copilot); the rest are "Also in your toolkit".

**Score and level**: AI readiness 0–100 is the average of Q8, Q9, Q10 and Q13 ("Not sure" counts as the low end). Below 35 → Launch, 35–64 → Accelerate, 65+ → Build; a manager+ who passes the Retool gate → Architect. The level only sets tone and pace; gates decide the tools.

**Progress** is saved in the browser (`localStorage`, key `rs-ai-path-v1`), so a refresh doesn't lose answers. `?reset=1` clears it.

**Submissions**: set `SUBMIT_ENDPOINT` in `path.js` (e.g. a Power Automate "When an HTTP request is received" URL) to POST `{submittedAt, name, email, department, roleLevel, branch, answers, score, level, primary, alsoInToolkit, nextUnlocks, recommendation}` once when someone finishes. Empty = nothing is sent.

Pronto and Retool AI have placeholder tool pages (`ai/pronto/`, `ai/retool/`) driven by their entries in `ai/assets/config.js` `tools`, with "Coming soon" trainings.

## RX Training Library (`/rx/`)

Live at **https://hub.richardssupply.com/rx/**. Video library for the Inventory Agreements RX Scan and RX Builder trainings.

| File | What it is |
| --- | --- |
| `rx/index.html` | The page: search, course filter, video cards, player |
| `rx/videos.json` | **All content**: courses and videos |
| `rx/rx.js`, `rx/rx.css` | Behavior and styling ; `rx/base.css` is its own copy of the site styles, so changes to the AI site don't affect it |

**What it does**
- Live search across title, description, keywords, and course; matching words are highlighted. Press `/` to jump to the search box.
- Course filter chips, videos grouped by course in module order, and a match count.
- Cards show the YouTube thumbnail (red artwork if it can't load). Clicking a card plays the video in a popup with a "Next" button to the following module.
- "Watched" checkmarks and "X of Y watched" per course, saved in that browser.
- Shareable links: `?q=min%20max`, `?course=rx-builder`, or `#v=VIDEOID` to open a specific video.

**Editing**: edit `rx/videos.json` on GitHub.
- Add a video: copy a block in `videos`, set `id` (the part after `watch?v=` in the YouTube link), `course`, `order`, `title`, `description`, and `keywords` (extra search words).
- Add a course: add a block to `courses` with a new `id`, then use that `id` on its videos.

## RX Performance Diagnostic (`/rx-fit/`)

Live at **https://hub.richardssupply.com/rx-fit/**. A five-minute self-guided performance diagnostic that reps or customers can use: company, how inventory is managed today, pain points, categories, brands and monthly spend. Results show a performance score (tachometer gauge), the recommended service tier (Tier 1 Core RX Support, Tier 2 Managed Replenishment, Tier 3 Automated Vending) with the tier comparison, a starting scope and next steps.

| File | What it is |
| --- | --- |
| `rx-fit/index.html` | The page shell: utility bar, RX header navigation, action bar |
| `rx-fit/fit.js` | Questions, scoring, tier logic and results. **`CONFIG` at the top** holds the results email, branches, tier names/minimums, tier comparison rows and the "Richards Xpress difference" copy |
| `rx-fit/fit.css` | Styling (standalone; RX black/red livery, Montserrat headings, Cool Slate (#65737E) accent from the RX brand guideline) |
| `rx-fit/img/` | Photos used on the start screen and results |
| `rx-fit/brand/` | Web-sized RX logo and icon used by the page |
| `rx-fit/media/` | Background loop (`bg-track.mp4`, 13s, 720p, silent, ~1.7 MB) and its still frame. Made from the original `rx_video_background.mp4` (slowed 25%). Paused when the tab is hidden; reduced-motion users get the still. |

**Branding**: the RX bar uses `rx-fit/brand/rx-horizontal-dark.png` (red/white horizontal logo) and `rx-fit/brand/rx-icon.png` as the favicon. These are web-sized copies of the official files in `brand/rx-logos/`.

**Less typing**: step 1 starts with the work email. The company name is guessed from the email domain (e.g. `acmesteel.com` → "Acme Steel") and the person's name from `first.last@`; free-mail addresses (Gmail, Outlook…) are skipped. Anything filled this way is tagged "filled from your email" and is never overwritten once the visitor edits it. Common answers are pre-selected from `CONFIG.defaults` in `fit.js`, and optional fields are marked.

**Optional lookup** (`CONFIG.enrichEndpoint`): point it at a Retool Workflow that takes `{email, domain}` and returns `{company, city, industry, employees, existing, custId, branch}` (e.g. a P21 customer match by email domain, or ZoomInfo). The page is public, so return only what you'd show anyone who types that email.

**Brand**: colors follow the Richards Xpress brand guideline (Deep Red #AB2C24, Cool Slate #65737E). Headings use Montserrat as a stand-in for Gotham; the guideline's Gotham needs a web-font license before it can be served here.

**Tier logic** (from the Sept 2026 sales rollout): $36K+/yr → Tier 2 (Tier 3 if they already use or want vending); $15K–$36K → Tier 1; below $15K → "find the right starting point". The spend ranges on step 4 break at $1,250 and $3,000 a month to line up with those minimums.

**Results** stay in the visitor's browser. They can email them (opens their mail app addressed to `CONFIG.contactEmail`), copy a summary, or print / save a PDF. Set `CONFIG.submitEndpoint` to a Retool Workflow webhook to log submissions instead.

## MeetingRunner (`/meeting-runner/`)

Live at **https://hub.richardssupply.com/meeting-runner/**. Runs team meetings: agendas are blueprints with timed items, and each one carries its own issues, to-dos, rocks (with milestones), scorecard metrics and team members. The timer steps through the items, and at the end it builds a summary you can copy or email.

Moved from Base44 in Nov 2026. It now runs on Microsoft 365:

| Piece | Where it lives now |
| --- | --- |
| Sign-in | Microsoft Entra ID (Richards Supply M365 accounts only) |
| Data | One JSON file per agenda in a SharePoint document library: `<folder>/agendas/<id>.json` |
| Summary email | Sent from the signed-in person's Outlook (shows in their Sent Items) |
| Settings | `meeting-runner/config.js` (edit on GitHub, no rebuild needed) |

| Path | What it is |
| --- | --- |
| `apps/meeting-runner/` | Source (React + Vite). `src/api/m365.js` is the Microsoft 365 back end |
| `meeting-runner/` | The built app that GitHub Pages serves. Don't edit by hand, except `config.js` |

**One-time setup**
1. **Entra app registration** (Entra admin center → App registrations → New registration): name it `MeetingRunner`, single tenant. Under **Authentication** → Add a platform → **Single-page application**, redirect URI `https://hub.richardssupply.com/meeting-runner/` (add `http://localhost:5173/meeting-runner/` too for local testing).
2. **API permissions** (Microsoft Graph, Delegated): `User.Read`, `Sites.ReadWrite.All`, `Mail.Send`. Click **Grant admin consent** so staff aren't asked to consent one by one.
3. **SharePoint site**: pick the site that will hold the agendas, and give everyone who runs meetings **Edit** access to it. The app creates the `MeetingRunner/agendas` folder itself.
4. Fill in `meeting-runner/config.js`: `tenantId` and `clientId` (from the app registration's Overview page) and `siteUrl` (currently `https://rscadminrichardssupply.sharepoint.com/sites/MeetingRunner`, a private team site backed by the MeetingRunner Microsoft 365 group). Commit it; the app is live about a minute later.

**Bringing over Base44 data**: in Base44, open the app's Dashboard → Data → Agenda → export as CSV. In MeetingRunner, click **Import** and choose that file. Agendas keep their IDs. Importing the same file again overwrites those agendas with the file's copy.

**Look**: Richards Supply brand base colors (Deep Red #AB2C24, charcoal/black from the logo, Cool Slate #65737E, warm off-white #F3F2EF) with Montserrat headings, matching the rest of the hub; the Richards Supply logo is in `meeting-runner/brand/`. The colors for issues, to-dos, rocks, scorecard and team, and the timer's countdown colors, are unchanged.

**Teams**: the **Teams** button creates teams and manages their members (a new team can copy the members of an existing agenda). Each agenda is put on a team in the agenda editor, and the home page shows a row per team with its agendas under it (plus a "No team" row). A team's agendas share its member list, so adding someone from any of them adds them to the team. Teams are saved as `<folder>/teams/<id>.json` next to the agendas.

**Rock milestones**: each rock can have any number of milestones, each with a **title**, a **description** and a **date**. Open a rock (the arrow on its card) to add, edit, check off or delete them. Milestones are listed in date order, past-due ones show their date in red, and the card shows "2/4 milestones" with a progress bar and an "overdue" count. Descriptions appear under the milestone in the meeting's Rocks tab and in the end-of-meeting summary. In Quick Import, write milestones as `Title | 2026-12-05 | Description`, or indent lines under a milestone to make them its description.

**Rock status (Active / Complete / Inactive)**: the Rocks panel and the meeting's Rocks tab each have three subtabs with counts. The check mark moves a rock to **Complete** (with the date); the trash can moves it to **Inactive** instead of erasing it. Either one can be moved back with **Restore**, and an inactive rock can be removed for good with **Delete forever** (asks to confirm). Rocks completed during a meeting are listed in its summary, and past meetings show rocks added, completed and made inactive.

**Milestones during a meeting**: in the meeting's Rocks tab, each active rock has **+ Add milestone** (title, optional description, date). Check milestones off or remove them right there without stopping the timer. Past meetings list milestones added and completed.

**Last meeting**: when a meeting is finished (or left after at least a minute, marked "ended early"), the agenda saves the date, length, items covered, issues solved, to-dos added/completed, who ran it and the notes. Cards show "Last met …"; click it for the full history.

**Quick Import**: the Issues, To Dos and Rocks panels have a **Quick Import** button: paste notes or a screenshot (Ctrl+V), or drop a Word, PDF, Excel, picture or text file. It finds one item per line or bullet, picks up teammate names as owners and dates as due dates (indented lines under a rock become milestones), and shows them for review before adding. The Scorecard panel's **Import past data** reads a pasted Excel/Sheets range, CSV, Excel, PDF or a screenshot (weeks across the top, weeks down the side, or Metric/Date/Value rows), matches rows to existing metrics or creates new ones, and fills the weekly history. Pictures are read in the browser (Tesseract OCR); its files are served from `meeting-runner/ocr/`, not a third-party site.

**Import agenda**: in the agenda editor, **Import agenda** (or the prompt on a new, empty agenda) takes a pasted screenshot, pasted text, or a Word/PDF/picture file. It finds the meeting name, each item, its minutes ("Segue 5 min", "IDS ..... 60", "(5)", "1 hr"), time ranges ("9:00-9:05 Segue") or start times ("9:00 AM Segue", length taken from the next start), presenters named in the line, and indented lines as notes. You review everything, then add the items after the current ones or replace them.

**During a meeting**: each tab has **Manage / Import**, which opens the same panel (full editing plus Quick Import) without stopping the timer, and the top bar has **Team**.

**Saving**: each change re-reads the agenda file and then saves it, so two people editing different sections (say, to-dos and the scorecard) don't wipe out each other's changes. If two people change the same section at the same moment, the later save wins, as it did in Base44.

**Changing the app**: edit the source in `apps/meeting-runner/`, then:

```
cd apps/meeting-runner
npm install
npm run dev       # local preview at http://localhost:5173/meeting-runner/
npm run publish   # builds and copies into /meeting-runner (keeps config.js), then commit
```

New pages go in `src/pages/` and `src/pages.config.js`; add the page name to `PAGES` in `scripts/publish.mjs` so its link works on GitHub Pages.

## RX brand files (`/brand/rx-logos/`)

Official Richards Xpress logo PNGs from the Managers SharePoint (RX / Richards Xpress Artwork / Logo Files): `horizontal/`, `horizontal-no-spacing/` (tightly cropped), `vertical/`, `icon/` and `monochrome/`. In each set, odd numbers include the "Inventory Solutions" tagline and even numbers don't for horizontal/vertical; variants with white lettering are for dark backgrounds. Source files (AI, EPS, PSD, SVG) stay on SharePoint.

`/brand/richards-supply/`: Richards Supply Company horizontal logo, white lettering (`rs-logo-horizontal-white.png`, for dark backgrounds) and dark lettering (`rs-logo-horizontal-dark.png`, for light backgrounds).

## Training Creator (admin)

Open **https://hub.richardssupply.com/ai/admin.html** (also linked as "Admin" in the site footer).

**Sign in once per computer** with a GitHub fine-grained token:
1. GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.
2. Repository access: only `ai-training`. Permissions: **Contents: Read and write**. Nothing else.
3. Paste it into the sign-in screen. It's stored only in that browser. Revoke it on GitHub any time.

**What you can do**
- Courses: create (blank or copied from another), duplicate, delete, reorder; set **Core** or **Tool** type, **Draft** or **Published**, required, audience, summary, intro, and the Microsoft Forms quiz link.
- Lessons: add, rename, set minutes and page heading, reorder, duplicate, delete.
- Content blocks: paragraph, subheading, bullet/numbered list, card grid (2–4 columns, optional images), callout (red/blue/green), key message banner, table (with colored status labels), image upload, video (Loom, YouTube, Vimeo, Stream, MP4), Red/Yellow/Green data levels, practice check, button link, report buttons, divider, two/three columns, and custom HTML.
- Formatting in text fields: `**bold**`, `*italic*`, `[link text](https://…)`, `==highlight==`. Table labels: `{ok}Approved`, `{warn}Yellow`, `{no}Not approved`, `{dark}Prohibited`.
- Look: each course has a cover photo (pick from the free-photo gallery, upload your own, or paste an Unsplash link), an artwork icon, and a color. Each lesson has a banner with an icon and color (Auto picks one). If a photo can't load, the colored artwork shows instead.
- Live preview (desktop and phone) beside the editor.
- **Publish changes** commits the content file; the site updates in about a minute. Unpublished edits are kept in the browser if you close the tab.
- More menu: download or import the content file as a backup, discard unpublished changes.
- "Practice without signing in" lets anyone try the editor without publishing.

Images upload to `ai/content/images/` when added; large photos are resized to 1600px wide.

**Note:** the content file (including draft courses) is public, like the rest of the site. Don't put anything in a course you wouldn't post on the training site.

## Home page settings

In `ai/assets/config.js`:
- `heroImage`: the photo in the home page banner.
- `skills`: the numbered "Skills you'll build" links on the home page (and "Popular topics" in the left menu). Each one points at a course ID and lesson number.

Photos come from Unsplash and are free to use under the [Unsplash License](https://unsplash.com/license). They load from Unsplash's servers, so they need internet access, like the rest of the site.

## Quiz links

1. Import the two quiz files into Microsoft Forms (Quick Import → Quiz) and set answers from the answer key.
2. In each form, choose **Collect responses** and copy the link.
3. Paste the link into the course's **Quiz** section in the Training Creator.

Until a link is set, the button shows "Quiz link coming soon".

## Unapproved-tool disclosure form

"Disclose an unapproved tool" buttons appear in Training 1 (Module 5 and Module 7), on the quick reference, and as a flag icon in the left rail on every page. The form is the preferred way to disclose; email is also accepted.

1. Open `forms/AI Tool Use Disclosure - Forms import.docx`, then in Microsoft Forms choose **Quick Import** → upload it → **Form** (not Quiz).
2. Check the imported questions. Set questions 1–4, 6, 8–12 to **Required**. On question 8 (data level), leave it single-choice.
3. Settings: **Only people in my organization can respond** and **Record name** on (the form has no name question; it relies on this). Turn on email notification of new responses.
4. Choose **Collect responses**, copy the link, and paste it into `ai/assets/config.js`:

```js
disclosureForm: "https://forms.office.com/r/ZZZZZZZZ",
```

Until it's set, the buttons open a pre-filled email to `contacts.email`. Once it's set, the main button opens the form and an "Email instead" button appears beside it.

## Publishing

Live at **https://hub.richardssupply.com/ai/** via GitHub Pages (Settings → Pages → `main` / root, custom domain in `CNAME`). The root `index.html` redirects to `/ai/`. Every push to `main` republishes it.

**Visibility note:** GitHub Pages sites are public on the internet, even when the repo is private (private-repo Pages needs a paid plan). The pages are tagged `noindex`, so search engines won't list them, but anyone with the link can read them. If the trainings should be employees-only, host the same files on Azure Static Web Apps with Microsoft Entra sign-in, or embed the live site in a SharePoint page with the Embed web part (SharePoint won't display uploaded HTML files).

## Editing content

Use the Training Creator. Link to a specific lesson with `#slide-N`, e.g. `course.html?id=training-1#slide-5`.

Progress (lessons viewed, quiz opened) is saved in the browser on that device and shows on the home page. The official completion record is the Microsoft Forms quiz.
