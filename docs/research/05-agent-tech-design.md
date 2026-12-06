# 05: How the live guide-generation agent is built

## Stack (as built)
- **Next.js (App Router) + TypeScript on Vercel.** Free hosting, one shareable link, and API routes support streaming.
- **Gemini API free tier via `@google/genai`.** A fixed, code-controlled pipeline rather than an open-ended agent, so it's predictable in a live demo and each stage can be explained. The brief says no paid accounts are needed, so the whole demo runs at $0.
- **Model:** `gemini-3.5-flash` by default (configurable via `GEMINI_MODEL`), falling back to `gemini-flash-latest` and `gemini-3.5-flash-lite` on 404 (model retired for the key) or 429 (free-tier quota is per model). `thinkingConfig.includeThoughts` streams thought summaries so the UI can show what the agent is doing.
- **Built-in tools (Google runs them, so we write no scraping code):** `googleSearch` and `urlContext`.
  - Search results arrive as `vertexaisearch` redirect links; we resolve them (HEAD, no follow) to real URLs so sources are clickable and checkable.
  - **Lesson learned:** asking the model to write source URLs into its text made it answer from memory and skip searching entirely (0 grounding chunks in every test). Removing that instruction restored searching (3/3 runs, 7–8 queries each). Citations are now built from `groundingMetadata.groundingSupports`, which maps text segments (UTF-8 byte offsets) to the search results that back them.
- **Structured output:** `responseMimeType: "application/json"` + `responseJsonSchema` generated from the same Zod schema the library uses (`z.toJSONSchema`). If the API rejects the schema we fall back to describing it in the prompt; output is validated with Zod and gets one repair attempt with the validation errors.
- **Storage:** hand-checked guides are JSON files in the repo (`src/data/guides/*.json`). Generated guides go to Upstash Redis when configured (share links persist across serverless instances), otherwise `.data/` locally or memory.

## Pipeline (each stage streams NDJSON progress events to the UI)
1. **Research:** Google Search + URL context over official docs first (developer portal, OAuth docs, app review/verification, scopes, rate-limit/terms pages), then community sources for real timelines. Search queries, results and fetched pages stream to the UI. If a pass returns no sources it retries once, then fails rather than publishing an unverifiable guide.
2. **Extract:** the dossier plus the list of URLs actually seen → guide JSON. Every claim carries `evidence` and `sources[]`.
3. **Verify:** a second call re-opens up to 20 cited URLs with URL context and checks each claim against its page. Unsupported claims are downgraded with a note; claims citing a host never seen during research are auto-downgraded. The UI shows the counts ("16 checked, 13 supported, 3 downgraded").
4. **Render and save:** the same React guide component the hand-written library uses, plus a share URL and Markdown export.

Observed latency is roughly 1.5–2 minutes per app, so the streamed progress UX matters. The route sets `maxDuration = 300`.

Cost: $0 on the free tier. The trade-offs are a small per-project quota, Google may use free-tier prompts to improve its products, and a flash-class model is less thorough than a frontier model. Generated guides are cached by slug so a repeat lookup costs nothing.

## Guide JSON schema (draft)
```ts
Guide {
  slug, appName, provider, website, developerPortalUrl, lastChecked, generatedBy: "human-verified" | "agent",
  verdict: { difficulty: "instant" | "easy" | "moderate" | "hard" | "gated",
             oneLiner },
  timelines: {
    firstConnection: { hands_on: "15 min", wait: "none" },   // dev / test mode
    production:      { hands_on: "4–8 h",  wait: "2–6 weeks", cost?: "$0–$4,500/yr" }
  },
  useCases: [ { id, label: "Read Gmail", scopes: [..], tier: "restricted", pathOverride? } ],  // difficulty depends on scope
  devModeLimits: [Claim],
  requirements: [ { item: "Privacy policy URL on verified domain", who: "human" | "agent" | "both", Claim } ],
  stages: [ { title, steps: [ { text, who, eta, link? } ], waitTime?, exitCriteria } ],
  blockers: [ { symptom, cause, fix, escalation } ],   // "when you get stuck"
  agentCan: [string], youMust: [string],
  composio: { managedAuthAvailable?: bool, note },     // skip-the-line option
  openQuestions: [ { question, emailTemplate } ],      // what remains uncertain
  claims-wide sources: Source[] , verification: { checked, supported, downgraded }
}
Claim { text, evidence: "tested" | "official" | "community" | "inferred", sources: [{url, title, quote?}], confidence }
```

## "Attempt setup" agent (stretch)
- Real setup attempts can't safely be fully automated: they need logins, CAPTCHAs, 2FA and credentials, which must stay out of the repo. Plan:
  - **We** attempt 3–4 setups by hand (or with a browser agent watching) and record a step log with screenshots; that's the **`tested`** evidence.
  - The product agent marks steps it *could* automate, such as filling in the app name, redirect URIs and scopes, or drafting the privacy policy, scope justification and demo-video script. These are shown as "🤖 Agent can do this", with a generated draft attached.
- Optional nice touch: a **"Generate my submission pack"** button that drafts the scope justification text, privacy policy section, and demo video shot list for the chosen scopes. This produces real artifacts, not just advice.

## Evaluation (what makes the "evidence" story credible)
- Run the agent on the 5–6 hand-verified apps and diff its output against our verified guide. Report accuracy per field and list what it got wrong. That diff is a strong section for the README / Verification page.
