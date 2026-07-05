# You Are The AI

An interactive AI-literacy browser game: you play the role of an AI assistant and
learn — from the inside — how it actually works and where the common myths break.
Built for a university *Tool Building* module, as the companion to a
"Will AI take our jobs?" street-interview series.

- **Landing page** (`/`) — a scrolling, terminal/matrix-styled intro.
- **Game** (`/play`) — two modes:
  - **Classic** — 5 myth-busting rounds, multiple choice, with a live "user
    satisfaction" meter and an end-of-run archetype ranking (ELIZA → GPT-4o).
  - **Free Chat** — one live round where you type your own replies to an
    AI-simulated user, then get graded on the whole conversation.
- **Share** — the results screen generates a 9:16 image to challenge friends.
- Fully **bilingual** (English / German).

## Tech stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Framer Motion.
AI features call the free **Hugging Face Inference Providers** router
(OpenAI-compatible) — no paid API required.

## Run locally

```bash
npm install
cp .env.example .env.local   # then paste a Hugging Face token (see below)
npm run dev                  # http://localhost:3000
```

The game is playable without a token — the simulated-user chat and the AI
grading simply fall back to neutral canned responses until a token is set.

## Environment variables

| Variable                   | Required        | Purpose |
|----------------------------|-----------------|---------|
| `HF_TOKEN`                 | for AI features | Hugging Face fine-grained token with the *"Make calls to Inference Providers"* permission ([create one](https://huggingface.co/settings/tokens)). Free tier. |
| `HF_MODEL`                 | optional        | Model override (default `Qwen/Qwen2.5-7B-Instruct:cheapest`). |
| `NEXT_PUBLIC_IG_CLIP_URL`  | optional        | Point the Instagram button at a real profile/clip. |

## Build & deploy

```bash
npm run build
npm start           # serves the production build
```

Deploys as a standard Next.js app. On **Vercel**: import the repo and add the
`HF_TOKEN` environment variable — no other config needed. Any Node host works
with `npm run build && npm start`.

## Notes

- `public/street-interviews.mp4` is a QuickTime-container clip; it plays in
  Safari/Chrome. If a target browser won't play it, re-export it as H.264 MP4.
- Secrets live only in `.env.local`, which is git-ignored — never commit tokens.
