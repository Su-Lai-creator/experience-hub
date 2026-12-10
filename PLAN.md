# Interactive Experiences Hub — Plan

Status 2026-12-11 01:02: Step 0+1 LIVE at https://experience-hub.astockwise.workers.dev/ — home page, Morse Code Trainer, Quiz Trainer, API on D1 (source "d1", 24 questions, COUNT verified). Repo in sync (GitHub Su-Lai-creator/experience-hub, branch main). Deployed as a Worker, not Pages; Git pushes do not auto-deploy this Worker — the D1 binding was added in the dashboard instead. Repo is currently PUBLIC; flip to private in Settings → Danger Zone → Change visibility. Next: phone-test the trainers, then Step 2 (daily challenge + leaderboard).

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
| KV | Cached home page, cached experience lists | 100k reads/day, 1k writes/day, 1 GB stored |
| Workers AI | Generates quiz questions, explains answers, writes experience descriptions | 10,000 Neurons/day |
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

- **Step 0 — Setup.** Repo + Pages project + first Worker in the astockwise account. Teaches: Pages + Workers basics.
- **Step 1 — Home page + first experience: Trainers & Quizzes.** DECIDED 2026-12-10: Trainers & Quizzes first. First trainer: Morse Code Trainer (learn mode + quiz mode, WebAudio, no external assets) + a Quiz Trainer with bundled questions. Questions in D1, API in Workers, question generation with Workers AI, site on Pages. Teaches: Pages + Workers + D1 + Workers AI.
- **Step 2 — Daily challenge + leaderboard.** Cron Trigger picks the daily challenge; scores saved to D1; leaderboard page. Teaches: Cron Triggers + D1 writes.
- **Step 3 — Assets.** Thumbnails and files in R2, resized with Images, cached lists in KV. Teaches: R2 + Images + KV.
- **Step 4 — Live quiz room.** Play the daily quiz together in real time with Durable Objects + WebSockets. Teaches: Durable Objects.
- **Step 5 — 3D simulator experience.** Mars-rover style: a 3D scene on Pages, models in R2. Teaches: R2 for heavy assets.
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
- First experience: Trainers & Quizzes (easiest, most proven) vs 3D Simulator (flashiest, hardest) vs Virtual Lab (medium).
- Confirm hosting in the astockwise account.
