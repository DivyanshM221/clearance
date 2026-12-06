# 00: Research summary and plan

Research date: 2026-12-05. Detailed, cited notes are in files 01–05 in this folder:
- 01: Composio concepts and competing guides
- 02: Google, Microsoft, Meta
- 03: developer and collaboration tools (GitHub, Slack, Notion, HubSpot…)
- 04: gated and enterprise providers (Salesforce, LinkedIn, Spotify, Shopify…)
- 05: technical design for the agent

---

## 1. The problem, in one paragraph
A developer's agent needs users to connect their accounts, for example Gmail. That requires a **provider OAuth app** (a client ID and secret registered with Google). In Composio, that app backs an **auth config** (`ac_`), which holds many **connected accounts** (`ca_`), one per end user. Composio offers its own managed OAuth apps for about 139 toolkits, but 548 require the developer to bring their own. Teams also want their own for branding, rate limits, or scopes Composio's app doesn't cover. **Tokens belong to one OAuth app, so switching later forces every user to reconnect.** Creating the app takes minutes. What nobody can predict is the path from "it works for me" to "any user can connect": reviews, business verification, security audits, install caps, partner gates.

## 2. Key insights from the research (these should shape the product)

1. **Two timelines, not one.** *Time to first connection* is almost always under an hour. *Time to production* ranges from 0 days (GitHub) to never (Spotify for small companies). Guides should show both, and separate **hands-on effort** from **waiting time**.
2. **Difficulty depends on what you build, not just which app.**
   - Google: sign-in is easy; Calendar or Sheets means about 10 business days of review officially (8–12+ weeks reported); Gmail read means about 6 weeks plus a paid yearly security assessment (CASA, roughly $540–$5,400+).
   - Slack: trivial to create, but since 2025-05-29 unlisted commercial apps are limited to 1 request/min on message history. That's useless for an AI agent and pushes it into the Marketplace (10+ active workspaces needed before applying, then up to about 12 weeks of review).
   - So the guide should ask **"What does your agent need to do?"** and compute the path from the answer.
3. **Common archetypes.** Every app fits one or two of these, which gives the library useful filters and a clear headline per guide:
   | Archetype | Meaning | Examples |
   |---|---|---|
   | ⚡ Instant | Create the app and any user can connect | GitHub, Notion, Linear, Asana, Airtable |
   | 🧢 Capped until listed / approved | Works but limited by user, install or connection count | HubSpot (25 installs), Dropbox (2 weeks after 50 users), Xero (5/50 connections), Spotify (5 users), Google Testing (100 users) |
   | 🔍 Review-gated | A review is required before the public can connect | Zoom, Shopify App Store, Figma, TikTok, Stripe Marketplace, Salesforce AppExchange |
   | 🎚️ Scope-dependent | Easy for basic scopes, heavy for sensitive ones | Google, Microsoft (admin consent), Meta, LinkedIn |
   | 🏢 Business-gated | Needs a legal entity, partner program, size threshold or payment | Meta Business Verification, LinkedIn CMA, Spotify 250k MAU, Microsoft Partner Center, X pay-per-use |
   | 🤖 AI-policy risk | Terms restrict AI use cases | Google Workspace (no training general models), Xero (no AI training), WhatsApp (bans general AI assistants since 2026-01-15), Slack rate limits |
4. **Recent platform changes make old blog posts wrong.** Examples: Salesforce blocked new Connected Apps (Spring '26), Shopify removed app creation in the store admin (Jan 2026), HubSpot's 25-install cap (Sept 2025), Slack rate limits (May 2025), Spotify's 250k MAU rule (May 2025), GitHub's expiring tokens (from 2027-01-05). That's why **live generation with dated sources** is valuable, and why every guide shows "last checked" and per-claim evidence.
5. **Nobody does this well yet.** Composio (about 99 guides at composio.dev/auth), Nango, Merge, Paragon and Arcade explain *how to click through app creation*. Only Nango gives a timeline, and only for Google. **None separate what the agent can do from what the human must do, label evidence per claim, or generate guides live.** That's our gap.
6. **The agent's job is split.** Agents can find docs, draft the privacy policy, write scope justifications and demo-video scripts, fill forms, and check the redirect URI setup. Humans must handle identity and business verification, payments (CASA, partner fees), DNS and domain verification, recording the demo video, and waiting.
7. **A Composio-specific gotcha worth surfacing:** Google verification needs a callback on *your* verified domain. Composio recommends a redirect on your own domain that forwards (302) to Composio's callback. Composio's docs also show two different callback URLs (`/api/v1/auth-apps/add` vs `/api/v3/toolkits/auth/callback`), so flag it as needing confirmation.

## 3. Product proposal
**Name:** Clearance (early placeholders were "Launch Path" and "OAuth Runway").

**Who it's for:** a developer or agent builder deciding whether, when and how to set up their own OAuth app before launch.

**Core experience**
1. **Library:** a grid of apps with archetype badges and the two-timeline summary. Search finds an existing guide, or offers "Investigate with agent".
2. **Guide page** (shareable URL, also exportable as Markdown):
   - **Verdict header:** archetype, *first connection* vs *production* time (hands-on vs waiting), cost, top 3 risks, and "Do you even need your own app? (Composio managed auth: yes/no)"
   - **"What does your agent need to do?" picker:** choose use cases (read email, send email, calendar…) and the scope tier, timeline and steps update to match.
   - **Path:** stages (Create → Test → Prepare submission → Review → Production), each step tagged 🤖 agent / 🧑 you, with ETA and exit criteria.
   - **Requirements checklist:** privacy policy, verified domain, business entity, demo video, CASA…
   - **When you get stuck:** symptom → cause → fix → who to contact, plus a ready-to-send email template for open questions.
   - **Evidence:** every claim badged ✅ Tested / 📄 Official / 💬 Community / 🔮 Inferred, with source links and a "last checked" date.
3. **Live investigation:** enter a name or URL and watch the agent work (searching, reading docs, extracting, verifying). Its claims are checked and downgraded where sources don't support them, and the finished guide renders and gets a share link.
4. **"How we know" page (verification report):** which setups we actually attempted, what the agent got wrong vs our verified guides, what we corrected, and what remains uncertain.

**Stretch:** a "Submission pack" generator that drafts the scope justification, privacy-policy clauses and demo-video shot list for the chosen scopes.

## 4. Demo apps (6, each a different challenge)
| App | Archetype | Why it's in the demo | Can we test hands-on for free? |
|---|---|---|---|
| **GitHub** | ⚡ Instant | Baseline: "this one takes 10 minutes and you're done" | Yes |
| **Slack** | 🧢 + 🤖 | Easy to build but hard for AI agents; the Marketplace gate is a surprising insight | Yes (free workspace) |
| **Google (Gmail/Calendar)** | 🎚️ + 🔍 | Scope-dependent; CASA; the 100-test-user path; the Composio redirect gotcha | Yes, up to Testing mode |
| **Microsoft (Outlook/Graph)** | 🎚️ + 🏢 | No review, but publisher verification and admin consent in enterprise tenants | Yes (free Entra tenant / M365 dev) |
| **HubSpot** | 🧢 | The 25-install cap until listed; marketplace requirements | Yes (free developer account) |
| **Spotify** *or* **LinkedIn** | 🏢 | Effectively gated; shows honest "you may not be able to do this" guidance | Spotify: creating the app needs the owner on Premium (that's itself a tested finding). LinkedIn: needs a Page. |

Backups for the live demo, which the agent should handle well: Notion, Zoom, Shopify, Salesforce, Dropbox, QuickBooks, Calendly.

## 5. Build plan (about 7–8 h)
| # | Block | Output |
|---|---|---|
| 1 | 1 h: Hands-on setup attempts for GitHub, Slack, Google, Microsoft, HubSpot | Step logs and screenshots giving ✅ Tested evidence and corrections |
| 2 | 1.5 h: Write 6 verified guides as JSON (from research and attempts) | `data/guides/*.json` |
| 3 | 2 h: Agent pipeline (resolve → research → extract → verify) with streamed progress (NDJSON) | `/api/investigate` |
| 4 | 2 h: UI (library, guide page with use-case picker, live investigation view, share and export) | The site, in your chosen design style |
| 5 | 1 h: Evaluation (agent vs verified guides), verification page, README, deploy | Submission |

## 6. Prerequisites
1. **Gemini API key (free tier):** from Google AI Studio, in a project *without* billing so it stays free. Local `.env.local` and Vercel env vars only, never committed.
2. **Accounts for hands-on tests:** GitHub, a free Slack workspace, a Google Cloud project, a Microsoft Entra / M365 dev tenant, a HubSpot developer account.
3. **Hosting:** a Vercel account plus a GitHub repo for the submission. Optional free Upstash Redis so generated guides persist.
4. **Decisions made:** six demo apps (Spotify chosen over LinkedIn as the business-gated example); product name **Clearance**.

## 7. Open uncertainties to keep visible (good material for the "what we couldn't verify" section)
- Exact CASA pricing; Meta review timelines (vendor blogs only); Google Calendar scope tiers.
- TikTok docs were down (503) during research; Intuit and Xero docs didn't render.
- Salesforce security review fee ($999 vs the older $2,550).
- Whether Slack's exemption for existing installs ended 2026-03-03 (community-only claim).
- Which Composio callback URL is canonical.
