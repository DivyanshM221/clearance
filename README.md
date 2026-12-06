# Clearance

**Know the whole OAuth journey before you leave.**

A developer building an AI agent needs their users to connect apps like Gmail, Slack or HubSpot. Before launch they usually need their *own* OAuth app with each provider, and then the provider has to approve it. Creating the app takes ten minutes. Approval can take zero days, a quarter, or never. Clearance tells you which, why, and what an agent can do for you on the way.

- **Departures (library):** six hand-verified guides chosen for very different routes (GitHub, Slack, HubSpot, Microsoft 365, Google Workspace, Spotify).
- **Live investigation:** type any app name or URL. An agent researches it, writes a guide in the same format, then fact-checks its own claims against the pages it read, streaming its progress. The result gets a permanent share link and a Markdown export.
- **How we know:** what was tested, what was corrected, what remains uncertain.

## What a guide tells you
| Question the developer has | Where it lives |
|---|---|
| How hard is this, really? | Headline, archetype badges, the scenery behind the header (clear sky → night = instant → gated) |
| How long, and how much work? | Two tickets: **first connection** vs **production**, each split into *hands-on* and *waiting*, plus cost and a log-scale timeline |
| It depends on what my agent does | **"What does your agent need to do?"** picker. Timelines, route stops and requirements change per use case (e.g. Google sign-in vs reading Gmail) |
| What exactly do I do? | **The route:** ordered stops, each step tagged ✦ Agent / ● You / ◐ Both, with "done when" exit criteria |
| What could trip me up? | Dev-mode limits, gotchas (recent policy changes, AI-specific rules), "When you get stuck" (symptom → cause → fix → escalation) |
| What can an agent do vs me? | "Agent vs you" split and per-step tags |
| Can I trust this? | Every claim has an evidence badge (Tested / Official / Community / Inferred / Unverified). Click it to see sources and quotes. Receipts section with corrections |
| Do I even need my own app? | Composio managed-auth card |

## Key decisions
1. **Two timelines, not a difficulty score.** Research showed time-to-first-connection is almost always under an hour; time-to-production ranges from 0 days to never. Collapsing these into "Hard" hides the most useful advice: *start building today and run approval in parallel.*
2. **Difficulty is per use case, not per app.** Google sign-in is instant; reading Gmail needs a paid security assessment. Slack is trivial to build, but since 2025 unlisted apps reading history are limited to 1 request/min, which makes the Marketplace mandatory for AI agents. So guides are structured around use cases and scopes.
3. **Evidence is a first-class field.** Provider docs are often stale and review timelines are rarely published. Showing *how we know* each claim, and refusing to quietly blend community anecdotes with official policy, matters more than sounding confident.
4. **Agents do research, writing and verification; humans do identity, money and waiting.** That split is how the product uses agents, and it's what each guide tells the developer.
5. **A fixed pipeline, not an open-ended agent.** Live generation is research (web search + fetch) → extract (structured output against the same Zod schema as the library) → verify (a second call re-opens the cited pages and checks each sourced claim against them; claims citing pages never retrieved are auto-downgraded). It's predictable enough to demo live and each stage is explainable.
6. **Focused scope:** six deep, verified guides covering six archetypes (instant, capped, review, scope-dependent, business-gated, AI-policy) rather than 100 shallow ones. The same schema and pipeline scale to the library.

## How the guides were built and checked
1. Four research agents surveyed 25+ providers (`docs/research/01–05`, every claim cited and labelled).
2. Per library guide, a second agent re-verified key claims against official sources and recorded corrections. Examples: Slack's own two doc sites contradict each other on the 2026-03-03 cutoff; Microsoft's default consent policy now blocks user consent for mail and calendar, not just files; Spotify's dev-mode limit is 5 users (25 is the Client ID cap); HubSpot removed legacy app creation in 2026.
3. Hands-on setup with free accounts (2026-12-06): we created a real GitHub OAuth App, Slack app and Google Auth Platform client, each pointed at Composio's callback, and stopped before granting access, publishing or submitting. 11 steps are now labelled *Tested*, with screenshots in `public/receipts/`. The tests confirmed most claims and produced 8 corrections, for example: new GitHub OAuth Apps expire tokens by default; Google's 100-user pre-verification cap counts test users over the app's lifetime; Google's client form now has a "Use this client for an AI-powered agent" option; Slack's create dialog offers an AI-agent template and a manifest route that pre-satisfies 3 of 4 public-distribution checks.

## Run locally
```bash
pnpm install
cp .env.example .env.local   # add a free GEMINI_API_KEY from aistudio.google.com/apikey (only needed for live investigations)
pnpm dev                     # http://localhost:3000
node scripts/validate-guides.ts   # validate library JSON against the schema
```
Optional: set `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` so generated guides persist across serverless instances (otherwise they're saved to `.data/` locally or kept in memory).

## Project map
- `src/lib/schema.ts`: the guide schema (shared by the library and the agent's structured output)
- `src/lib/agent/`: research → extract → verify pipeline and prompts (Gemini API free tier with Google Search + URL-context grounding)
- `src/app/api/investigate/route.ts`: streams agent progress as NDJSON; light per-IP rate limit
- `src/data/guides/*.json`: hand-verified library
- `src/components/GuideView.tsx`: guide page (use-case picker, route, evidence drawer)
- `docs/research/`: raw research notes with sources

## Limitations
- Review timelines are mostly community-reported. Providers rarely publish SLAs, so we show ranges.
- Hands-on tests cover GitHub, Slack and Google up to the consent screen. Microsoft, HubSpot and Spotify are sourced but not tested. We did not complete any provider approval (CASA, Slack Marketplace, Spotify extended quota); those stages are sourced, not tested.
- The verifier checks claims against the pages the agent read; it can't detect a page that is itself out of date, and search-result snippets can't be fully checked.
- Live investigations run on the Gemini API **free tier** (no paid account needed, in line with the brief). That keeps the demo free but means: quota is small and set per project in AI Studio (a busy demo can hit 429s, which the UI explains), free-tier prompts may be used by Google to improve its products, and a flash-class model is less thorough than a frontier model. The model is configurable via `GEMINI_MODEL`. Defaults to `gemini-3.5-flash`, falling back to `gemini-flash-latest` and `gemini-3.5-flash-lite` when a model is retired or out of free quota. A run takes about 1–3 minutes (a test run on Notion took about 2); results are cached by slug.
- Search grounding returns redirect links; the agent resolves them to real URLs so sources are clickable and checkable.
- Citations come from Gemini's grounding metadata (which sentence is backed by which search result), not from URLs the model types. Asking the model to write URLs itself made it answer from memory and skip searching, so the research prompt deliberately never asks for them. If a research pass still returns no sources it retries once, then fails rather than publishing an unverifiable guide.
- Generated guides persist only with Redis configured; without it, share links survive only on the instance that created them.
- No auth; the rate limit is per-instance and in-memory.

Credentials are never committed: `.env*` is git-ignored except `.env.example`.
