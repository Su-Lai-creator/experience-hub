# Interactive Experiences Hub — Plan

Status 2026-12-11 (Step R3 — AI Chat): AI Chat tool added in code — `POST /api/ai/chat` (`@cf/meta/llama-3.1-8b-instruct`, last-10-messages history, plain-text replies) + `/tools/chat.html` (bubbles, starter prompts, typing indicator) + home card (4 live tools). Daily guard (100 chats/day) is implemented in KV, but the binding is PARKED as comments in wrangler.toml until the KV namespace is created in the dashboard and its ID filled in — chat works without it, guard skipped. KV is next-to-cover. Needs a dashboard redeploy after push. Earlier: (Step R2 — Workers AI) Workers AI added — `POST /api/quiz/generate` writes fresh quiz questions into D1 with `@cf/meta/llama-3.1-8b-instruct` (max 5 per call, 50 AI questions/day guard in D1 to protect the 10,000 Neurons/day free allowance), `[ai]` binding in wrangler.toml, "Generate fresh questions with AI" button on the Quiz Trainer. Needs migrations/002-ai-questions.sql run once in the D1 console (adds source + created_at to questions), then a dashboard redeploy (which applies the AI binding). Covered so far: Workers, D1, Workers AI. Earlier: (rework R1) Step 0+1 LIVE at https://experience-hub.astockwise.workers.dev/ — API on D1 (source "d1", 24 questions). Rework R1 rebuilt the front end: the site is now a TOOLS hub with weight, not cheap games. New tools: QR Code Generator, Book of Shapes (generative art + D1 gallery), 3D Rover (Three.js, procedural Mars terrain). Design: Bento Box Grid + Editorial + oversized hero type, dark-first with a day/night sun↔moon toggle, three-layer tokens (public/tokens.css), palette colors.csv #27 + typography #1 (Playfair Display + Inter), single accent, no glow/shimmer. Trainers stay, listed lower. Repo in sync (GitHub Su-Lai-creator/experience-hub, branch main). Deployed as a Worker, not Pages; Git pushes do NOT auto-deploy this Worker — redeploy from the Cloudflare dashboard after pushing. Repo is currently PUBLIC; flip to private in Settings → Danger Zone → Change visibility. R1.1 (2026-12-11): widened .wrap to 1280px (1360px on ≥1440px screens); day/night toggle ported from hashi-co — single-SVG sun↔moon morph + View Transitions circular wipe from the button (250ms colour cross-fade fallback). Next: phone-test the new tools, run migrations/001-creations.sql in the D1 console, then Step 2 (daily challenge + leaderboard).

Decision made 2026-12-10 by Sulaiman. Goal: a website that covers as much of Cloudflare's free tier as possible, by giving every free service a real job. Free / no-card only. Host in the `astockwise` Cloudflare account (only Adobe Tracker lives there — 99 Workers and 9 databases of headroom).

## The idea in one line

One site holding small interactive web apps you can use in the browser for free — the "wow, this website does X" format from the Tech Setups reels. One experience at a time, each one shareable like a reel.

## Evidence it works (from the Facebook pages Sulaiman sent)

- Mavii Marketing (430K followers): free AI-tool lists + "comment SEND for 500+ tools" funnel into paid social media services. Directories like aichief.com (10,285 tools) get promoted for free.
- Tech Setups (155K): reel 1 — Mars rover 3D simulator, fable-rover.vercel.app (57 likes). Reel 2 — SampleSizeOne.com, dozens of free interactive learning trainers, 2,329 likes, comments begging for the link. Reel 3 — Robotics Lab, virtual Arduino/Raspberry Pi lab, 1,574 likes.
- https.tips (10K): short tech-tip videos; newest post a "Text Match Cut" video tool ($20 lifetime offer, site never named).
- Agent Hunter reel: Telefy Cloud — Telegram as free cloud storage (Bengali tutorial). Same theme: free stuff people want. A "free storage" corner fits the hub later.
- Pattern: these pages tease a website without naming the link — the link lives in comments/DMs. Our site does the opposite and better: name it, link it, explain it.

Out of scope (Sulaiman's call): audio drama, Adobe Tracker, paper business.

## Site structure

- Home: grid of experiences, each with a thumbnail, one-line "what it does", and a Try button. Search across experiences.
- Experience page: the interactive app itself + short how-to + "more like this".
- Daily challenge: one new challenge a day, with a leaderboard.
- Leaderboard: top scores per experience.
- About: what the site is, why everything is free.

## Cloudflare architecture — every service earns its place

| Service | Job on this site | Free limit (checked 2026-12-10) |
|---|---|---|
| Pages | Hosts the site and all experiences | 500 builds/month |
| Workers | APIs: scores, search, challenge of the day | 100,000 req/day, 100 Workers/account |
| D1 | Quiz questions, scores, leaderboard, progress | 10 DBs, 500 MB each, 5 GB total, 5M rows read/day, 100k written/day |
| R2 | 3D models, images, audio files for experiences | 10 GB-month, zero egress fees |
| KV | Daily AI chat counter (100 chats/day); cached lists later — **NEXT TO COVER (Step R3, 2026-12-11)**: guard code live in the worker, binding parked in wrangler.toml until the namespace is created | 100k reads/day, 1k writes/day, 1 GB stored |
| Workers AI | Generates quiz questions, explains answers, writes experience descriptions — **COVERED (Step R2, 2026-12-11)**: `POST /api/quiz/generate`, llama-3.1-8b-instruct, 50 AI questions/day guard | 10,000 Neurons/day |
| Durable Objects | Live quiz rooms (people play together in real time) | 100k req/day, 13,000 GB-s/day, 5M rows read/day, 100k written/day, 5 GB SQLite total — SQLite backend only on free |
| Queues | Background jobs: generate new questions, process uploads | 10,000 ops/day |
| Workflows | Multi-step content pipeline (generate → check → publish) | 3,000 steps/day |
| Cron Triggers | Daily challenge, dead-link checks, new-experience mail prep | Inside Workers |
| Turnstile | Protects score submissions and forms from bots | Free |
| Images | Thumbnails and resized experience images | 5,000 transformations/month |
| Browser Rendering | Screenshots of experiences for thumbnails | 10 min/day |
| Vectorize | Search experiences by meaning, not just keywords | Free tier — verify limits at setup |
| AI Gateway | Sits in front of Workers AI calls (usage + caching) | Core features free |
| Email Routing | Contact mail + receiving (inbound only) | Free |
| Web Analytics | Traffic, no cookies | Free |
| WAF + rate limiting | Block abuse, 1 free rate-limit rule | Free |
| Zero Trust Access | Lock the admin pages without building auth | Free up to 50 users |

Note: Email Routing only receives mail. A weekly newsletter needs an outbound sender later (free tier of an external sender) — not in phase 1.

## Build order — one concept at a time, one experience at a time

Each step teaches one Cloudflare service properly, with an example from this site.

- **Step 0 — Setup.** Repo + Pages project + first Worker in the astockwise account. Teaches: Pages + Workers basics. DONE.
- **Step 1 — Home page + first experience: Trainers & Quizzes.** DECIDED 2026-12-10: Trainers & Quizzes first. First trainer: Morse Code Trainer (learn mode + quiz mode, WebAudio, no external assets) + a Quiz Trainer with bundled questions. Questions in D1, API in Workers, question generation with Workers AI, site on Pages. Teaches: Pages + Workers + D1 + Workers AI. DONE, live.
- **Rework R1 — Tools-first redesign (2026-12-11).** The site is a TOOLS hub with weight, not cheap games. New design system from the ui-ux-pro-max skill (Bento Box Grid #39, Editorial Grid #66, Exaggerated Minimalism #47; palette #27 + typography #1; three-layer tokens in public/tokens.css; day/night sun↔moon toggle in public/theme.js). Three real tools: QR Code Generator (client-side, PNG/SVG download), Book of Shapes (seeded generative art, D1 gallery via /api/creations), 3D Rover (Three.js, procedural Mars terrain, WASD + touch). Trainers stay, listed lower. Teaches: design tokens, day/night theming, D1 writes. DONE (code), awaiting deploy + D1 migration 001.
- **Step R2 — Workers AI (2026-12-11).** `POST /api/quiz/generate` generates fresh quiz questions into D1 (`@cf/meta/llama-3.1-8b-instruct`, defensive JSON parsing + validation, max 5 per call, 50/day D1 guard); `[ai]` binding in wrangler.toml; migrations/002-ai-questions.sql adds source + created_at; Quiz Trainer gains a "Generate fresh questions with AI" button. Teaches: Workers AI + Neurons budgeting. DONE (code), awaiting migration 002 + dashboard redeploy.
- **Step R3 — AI Chat (2026-12-11).** Sulaiman asked "can we use ai like a chat bot" — yes: `/tools/chat.html` + `POST /api/ai/chat` on the existing Workers AI binding (last-10-messages history, plain-text replies, starter prompts). Daily guard (100 chats/day) implemented in KV, binding parked in wrangler.toml pending namespace creation — KV becomes covered once the namespace exists and the binding is uncommented. Teaches: chat-style Workers AI + KV counters. DONE (code), awaiting dashboard redeploy + KV namespace.
- **Step 2 — Daily challenge + leaderboard.** Cron Trigger picks the daily challenge; scores saved to D1; leaderboard page. Teaches: Cron Triggers + D1 writes.
- **Step 3 — Assets.** Thumbnails and files in R2, resized with Images, cached lists in KV. Teaches: R2 + Images + KV.
- **Step 4 — Live quiz room.** Play the daily quiz together in real time with Durable Objects + WebSockets. Teaches: Durable Objects.
- **Step 5 — 3D simulator experience.** DONE in spirit by R1's 3D Rover (procedural terrain instead of R2 models). A second, model-based 3D experience can reuse R2 later.
- **Step 6 — Virtual lab experience.** Robotics-Lab style: assemble/wire something in 3D, run steps, quiz at the end. Reuses steps 1–5.
- **Step 7 — Background pipeline + hardening.** Queues + Workflows generate new questions in the background; Turnstile on score forms; Access locks admin; Analytics + WAF on. Teaches: Queues, Workflows, Turnstile, Access.
- **Later — Free storage corner.** Guides + a small tool around genuinely free storage (Telefy-style idea, R2's own 10 GB). Only after the core hub works.

## Money path

1. Traffic first: each experience is a shareable page (reels point at it).
2. Ads once traffic exists.
3. Affiliate links per experience (gear, courses, tools related to that experience).
4. Later: sponsored/featured experiences.

## Open decisions

- Site name (working title: Experience Hub). Candidates to pick from later.
- Rework R1 decided 2026-12-11: tools-first (QR Code Generator, Book of Shapes, 3D Rover); trainers stay, listed lower. Next tools in line: PDF Tools, Human Atlas, Circuit Lab.
- Confirm hosting in the astockwise account.
