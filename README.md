# 2026: My Year in Code & AI — Yadav Shubham Dashrath

An interactive, mobile-first **"2026 Year in Review"** single-page developer recap for **Yadav Shubham Dashrath** (AI/ML & AI Developer, India), crafted with a Spotify-Wrapped-inspired dark editorial theme.

## Structure & Files

- `index.html` — Semantic HTML5 architecture covering all 6 chapters in order, accessible landmarks, inline SVG favicon, Recruiter / Judge Snapshot drawer, and Cover Card markup.
- `styles.css` — Mobile-first responsive CSS (`375px` to `1440px+`), zero horizontal overflow, container-query scaled Cover Card (`16:9` / `1200×630`), 3D tactile flip cards, print-ready cover rules, and `prefers-reduced-motion` support.
- `app.js` — Zero-dependency ES6 interactivity: scroll-tracked chapter progress rail (`1/6`–`6/6`) with Prev/Next controls, animated counters, card flip toggles, `localStorage`-backed Highlight Vote with live percentage bars & reset, accessible drawer focus management, PNG Canvas cover export, and clipboard share toast.

## Key Features

1. **Top Chapter Progress Bar & Controls (`1/6`–`6/6`)**: Smoothly tracks reading progress, lets visitors jump directly to any chapter or step via Prev/Next (`[` / `]` keyboard shortcuts also supported).
2. **Hero / Opening Screen**: Title, subtitle, core focus pills, animated telemetry counters, and quick access to start the recap or open the executive snapshot.
3. **4 Full-Width Highlight Cards (`Problem → Solution → Outcome`)**:
   - **Track 01 — Fullstack Momentum**: Modern Digital ToDo App & Marketplace Dispute Resolution workflows.
   - **Track 02 — Diving Deep into AI & RAG**: `self-correcting-agentic-rag` & Conversational RAG UI.
   - **Track 03 — Debugging & Persistence**: CORS policies, backend configs, callbacks, and `pytest` suppressions.
   - **Track 04 — Stepping into AI Evaluation**: Identity verification & rubric-based AI evaluation via Handshake AI & Rubrics Academy.
   - Each card includes a tactile **3D tap-to-flip back face** revealing the **Lesson Learned**.
4. **Recruiter / Judge Snapshot Drawer**: Scannable 30-second executive matrix with jump-to-card links and one-click brief copy.
5. **Interactive Highlight Vote (`localStorage`)**: Tap-to-vote buttons, live animated percentage bars, leading indicator, and reset option.
6. **Submission Cover Preview & Export**: Switchable `16:9` / `1200×630` cover card with instant **Download PNG Cover** and **Print / Save PDF** export.
7. **Closing Screen & Privacy-Safe Footer**: Bold 2027 transition, Share / Copy Link toast feedback, and zero personal emails, phone numbers, or sensitive IDs.

---

## Local Preview

Since this site uses clean static HTML/CSS/JS with zero build tools or external dependencies, run any static server locally:

```bash
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

---

## Deploy Free (Zero Config)

### Option 1: Vercel (Free Tier)
1. Push this folder to a GitHub repository (or install the Vercel CLI: `npm i -g vercel`).
2. Run `vercel` in the project directory (or import the repo in the Vercel dashboard with **Framework Preset: Other** and empty build command).
3. Your live `*.vercel.app` URL is ready in seconds.

### Option 2: Netlify (Free Tier / Drag & Drop)
1. Open [app.netlify.com/drop](https://app.netlify.com/drop) and drag the project folder directly onto the page — **or** connect your GitHub repository with an empty build command and publish directory `.`.
2. Netlify serves `index.html` automatically over HTTPS.

### Option 3: GitHub Pages (Free)
1. Push `index.html`, `styles.css`, `app.js`, and `README.md` to your GitHub repository's `main` branch.
2. Open **Settings → Pages → Build and deployment**.
3. Select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
4. Your site publishes at `https://<your-username>.github.io/<repo-name>/`.
