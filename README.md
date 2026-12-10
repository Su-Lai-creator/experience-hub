# Experience Hub

Free interactive experiences that run in the browser — starting with a Morse Code
Trainer and a Quiz Trainer. Built entirely on Cloudflare's free tier: Pages,
Workers (Pages Functions), and D1. No sign-up, no cost, no card.

Live experiences: Morse Code Trainer (`/trainers/morse.html`), Quiz Trainer
(`/trainers/quiz.html`). Coming next (Step 2+): Daily Challenge, Live Quiz Room,
3D Simulator, Virtual Lab.

## Repo layout

```
PLAN.md                 Project plan (scope, architecture, build order)
public/                 The site. Served as-is by Cloudflare Pages.
  index.html            Home page: experience grid + search
  trainers/
    morse.html          Morse Code Trainer (Learn + Quiz, WebAudio sound)
    quiz.html           Quiz Trainer (10 questions per game, bundled bank of 24)
src/
  worker.js             Shared API: GET /api/trainers, GET /api/quiz/questions
functions/api/          Pages Functions: thin wrappers over src/worker.js
schema.sql              D1 schema (questions, scores) + 24 seeded questions
wrangler.toml           Pages output dir + D1 binding (DB)
```

## Deploy — exact steps, in order

### 1. Create a private GitHub repo and push

On github.com: **New repository** → name `experience-hub` → **Private** →
Create. Then, from this folder:

```sh
git init
git add .
git commit -m "Step 0+1: home page, Morse Code Trainer, Quiz Trainer, API + D1 schema"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/experience-hub.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. If `git push` asks for a
login, use a personal access token as the password (GitHub no longer accepts
account passwords for push).

Verify: open `https://github.com/YOUR-USERNAME/experience-hub` — you should
see `public/`, `src/`, `functions/`, `schema.sql`, `wrangler.toml`, `README.md`.

### 2. Connect Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** →
   **Connect to Git** → pick the `experience-hub` repo.
2. Project name: `experience-hub`.
3. Framework preset: **None**.
4. Build command: leave empty (the site is plain HTML, no build step).
5. Build output directory: `public`
6. **Save and Deploy**.

Verify: the Pages dashboard shows a `*.pages.dev` URL. Open it — the home
page loads with two live cards (Morse Code Trainer, Quiz Trainer) and four
"Coming soon" cards. Open both trainers and play one round of each. At this
stage the Quiz Trainer uses its bundled questions (the API falls back
automatically), so everything works before D1 exists.

### 3. Create the D1 database

On your own computer (one time — needs Wrangler, free, no card):

```sh
npx wrangler login
npx wrangler d1 create experience-hub-db
```

The command prints a `database_id`. Copy it, then paste it into
`wrangler.toml`, replacing `REPLACE_ME` on the `database_id` line. Commit
and push:

```sh
git add wrangler.toml
git commit -m "Add D1 database_id for experience-hub-db"
git push
```

Pages redeploys automatically on push.

Then create the tables and seed the 24 questions (run both — the first targets
the local dev database, the second the live one):

```sh
npx wrangler d1 execute experience-hub-db --file=schema.sql
npx wrangler d1 execute experience-hub-db --file=schema.sql --remote
```

If the Pages dashboard does not pick up the D1 binding from `wrangler.toml`,
add it by hand: Pages project → **Settings** → **Functions** → **D1 database
bindings** → **Add binding** → variable name `DB` → database
`experience-hub-db` → Save, then **Retry deployment**.

Verify: open `https://YOUR-SITE.pages.dev/api/trainers` — you should get JSON
with 6 trainers (2 live, 4 coming soon). Open
`https://YOUR-SITE.pages.dev/api/quiz/questions` — you should get JSON with
`"source": "d1"` and `"count": 24`. If it says `"source": "bundled"`, the D1
binding is not attached yet — check the binding step above.

### 4. Redeploy (automatic)

Every `git push` to `main` redeploys Pages. No manual step needed after step 3.

## Local check (before pushing)

```sh
node --check src/worker.js
node --check functions/api/trainers.js
node --check functions/api/quiz/questions.js
python3 -m http.server 8000 --directory public
```

Then open `http://localhost:8000/` and check the home page, both trainers,
and that no page shows placeholder text. (The Quiz Trainer will use its
bundled questions locally, since `/api/quiz/questions` is not served by the
static server — that is expected.)

## Notes

- Sound in the Morse Trainer is generated live with WebAudio. No audio files.
- Best scores are saved in the browser's localStorage, on the device only.
- Free-tier limits this site is designed around: Workers 100,000 req/day,
  D1 500 MB per database, R2 10 GB-month (not used yet — Step 3).
