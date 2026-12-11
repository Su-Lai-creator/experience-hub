# Experience Hub

Free tools with weight, in your browser — starting with a QR Code Generator,
a Book of Shapes (generative art), and a 3D Rover, plus the original Morse Code
Trainer and Quiz Trainer. Built entirely on Cloudflare's free tier: Workers
(with static assets), D1, and Workers AI (Step R2: the Quiz Trainer can
generate fresh questions). No sign-up, no cost, no card.

Live tools: QR Code Generator (`/tools/qr.html`), Book of Shapes
(`/tools/shapes.html`), 3D Rover (`/tools/rover.html`). Trainers:
Morse Code Trainer (`/trainers/morse.html`), Quiz Trainer
(`/trainers/quiz.html`). Coming next: PDF Tools, Human Atlas, Circuit Lab,
Daily Challenge.

## Repo layout

```
PLAN.md                 Project plan (scope, architecture, build order)
public/                 The site. Served as static assets by the Worker.
  index.html            Home page: editorial hero, bento tool grid + search
  tokens.css            Design tokens (three layers) + shared base styles
  theme.js              Day/night toggle (sun/moon morph, circular wipe)
  tools/
    qr.html             QR Code Generator (client-side, PNG/SVG download)
    shapes.html         Book of Shapes (seeded generative art + D1 gallery)
    rover.html          3D Rover (Three.js, procedural Mars terrain)
  trainers/
    morse.html          Morse Code Trainer (Learn + Quiz, WebAudio sound)
    quiz.html           Quiz Trainer (10 questions per game, bundled bank of 24)
src/
  worker.js             API: GET /api/trainers, /api/quiz/questions,
                        /api/tools, GET/POST /api/creations,
                        POST /api/quiz/generate (Workers AI); serves assets
functions/api/          Pages Functions: thin wrappers over src/worker.js
schema.sql              D1 schema (questions, scores, creations) + 24 seeded questions
migrations/
  001-creations.sql     ONLY the creations table — for live databases that
                        already have questions + scores (see below)
  002-ai-questions.sql  ONLY the source + created_at columns on questions
                        (Workers AI, Step R2 — see below)
wrangler.toml           Worker entry point (src/worker.js) + assets dir
                        + D1 binding (DB) + Workers AI binding (AI)
```

## Design system

`public/tokens.css` holds three token layers (primitive → semantic →
component) from the ui-ux-pro-max skill: Bento Box Grid (#39), Editorial
Grid (#66), Exaggerated Minimalism (#47); palette colors.csv #27 + typography
#1 (Playfair Display + Inter); dark-first with a light theme under
`[data-theme="light"]`. No raw hex in UI components — always `var()`.
`public/theme.js` is the day/night toggle on every page (top-right of the
header): sun↔moon morph, circular wipe from the button, persisted in
localStorage, instant swap when `prefers-reduced-motion` is set.

## Deploy — how it actually works

This project deploys as a **Worker** (`experience-hub`), not a Pages project.
The repo is the source of truth on GitHub (`Su-Lai-creator/experience-hub`,
branch `main`).

**Important: Git pushes do NOT auto-deploy this Worker.** After pushing,
redeploy from the Cloudflare dashboard: Workers & Pages → experience-hub →
Deployments → **Retry deployment** (or Deploy). If a push changes
`wrangler.toml` bindings, the redeploy applies them.

The D1 binding is already attached in the dashboard (Settings → Bindings:
D1 database `DB` → `experience-hub-db`). It is also in `wrangler.toml`
(`[[d1_databases]]`, database_id `925fd055-9cda-415f-be43-12f73d9a3cb9`).

### D1 migration for the creations table (one time)

The live database already has `questions` + `scores`. Do NOT run the whole
`schema.sql` again (it would re-insert the 24 questions). Run only the
migration, in the dashboard:

1. Cloudflare dashboard → **Workers & Pages → D1** → `experience-hub-db` →
   **Console**.
2. Paste the contents of `migrations/001-creations.sql` and press **Execute**.
3. Check Overview → **Number of Tables** is 3 (questions, scores, creations).

For a fresh database, `schema.sql` alone is enough (it now includes
`creations`).

### D1 migration for AI questions (Step R2, one time)

Workers AI question generation needs two extra columns on `questions`
(`source` + `created_at`). Same pattern as above — run only the migration,
never the whole `schema.sql`:

1. Cloudflare dashboard → **Workers & Pages → D1** → `experience-hub-db` →
   **Console**.
2. Paste the contents of `migrations/002-ai-questions.sql` and press
   **Execute** (run it once; running it again errors harmlessly because the
   columns already exist).
3. Redeploy the Worker from the dashboard (Workers & Pages →
   experience-hub → Deployments → **Retry deployment**). The redeploy
   applies the `[ai]` binding from `wrangler.toml` — Git pushes do NOT
   auto-deploy, so this step is what turns Workers AI on.

`POST /api/quiz/generate` then writes up to 5 fresh questions per call
into D1 (model `@cf/meta/llama-3.1-8b-instruct`), capped at 50 AI
questions per day by a D1 count check, to protect the free 10,000
Neurons/day allowance. The Quiz Trainer page has a "Generate fresh
questions with AI" button that calls it.

Verify: open `https://experience-hub.astockwise.workers.dev/api/tools` —
JSON with 7 tools (3 live). Open
`https://experience-hub.astockwise.workers.dev/api/quiz/questions` — JSON
with `"source": "d1"` and `"count": 24`. Open
`https://experience-hub.astockwise.workers.dev/api/creations` — JSON with
`"creations": []` until someone saves a shape. If quiz questions say
`"source": "bundled"`, the D1 binding is not attached — check the binding
step above.

## Local check (before pushing)

```sh
node --check src/worker.js
node --check public/theme.js
python3 -m http.server 8000 --directory public
```

Then open `http://localhost:8000/` and check the home page, all three tools,
both trainers, and that no page shows placeholder text. (The Quiz Trainer
uses its bundled questions locally, its AI button shows "AI is unavailable
right now.", and Book of Shapes shows "saving unavailable" locally, since
`/api/*` is not served by the static server — that is expected.)

To check the API logic without Cloudflare, the worker's `handleApi` can be
exercised in Node with a stubbed `env` (no `DB` → bundled questions,
creations `[]`, creations POST → 503; no `AI` → generate POST → 503
`ai_unavailable`).

## Notes

- Sound in the Morse Trainer is generated live with WebAudio. No audio files.
- Best scores are saved in the browser's localStorage, on the device only.
- QR codes are generated locally (qrcodejs via cdnjs); nothing is uploaded.
- The 3D Rover terrain and rover are generated in code (Three.js via cdnjs);
  no models or textures are downloaded. If the library fails to load, the
  page says so instead of showing a blank page.
- Free-tier limits this site is designed around: Workers 100,000 req/day,
  D1 500 MB per database, Workers AI 10,000 Neurons/day (generation capped
  at 50 questions/day in the worker), R2 10 GB-month (not used yet — Step 3).
