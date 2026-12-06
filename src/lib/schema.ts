import { z } from "zod";

/**
 * Guide schema: shared by the hand-verified library (src/data/guides/*.json)
 * and the live agent (which must emit exactly this shape).
 * Keep constraints simple (no min/max) so it converts cleanly to a JSON schema
 * for structured outputs.
 */

export const Evidence = z.enum(["tested", "official", "community", "inferred", "unverified"]);
export type Evidence = z.infer<typeof Evidence>;

export const Who = z.enum(["agent", "you", "both"]);
export type Who = z.infer<typeof Who>;

export const Source = z.object({
  title: z.string().describe("Short page title, e.g. 'Google: OAuth app verification FAQ'"),
  url: z.string().describe("Exact URL the claim came from"),
  quote: z.string().optional().describe("Short verbatim excerpt that supports the claim, if available"),
});
export type Source = z.infer<typeof Source>;

export const Claim = z.object({
  text: z.string().describe("One factual statement, written for a developer"),
  evidence: Evidence,
  sources: z.array(Source),
  note: z.string().optional().describe("Caveat, date of policy change, or why confidence is limited"),
});
export type Claim = z.infer<typeof Claim>;

export const Timeline = z.object({
  handsOn: z.string().describe("Human working time, e.g. '15 min', '1–2 days'"),
  wait: z.string().describe("Calendar waiting time outside your control, e.g. 'none', '2–6 weeks'"),
  waitDaysMin: z.number().describe("Lower bound of waiting, in days (0 if none)"),
  waitDaysMax: z.number().describe("Upper bound of waiting, in days. Use 365 for 'indefinite / may never be approved'"),
  cost: z.string().optional().describe("Out-of-pocket cost, e.g. '$0', '$540–$5,400 / yr (CASA)'"),
});
export type Timeline = z.infer<typeof Timeline>;

export const Archetype = z.enum([
  "instant", // create the app and anyone can connect
  "capped", // works, but user/install/connection caps until approved or listed
  "review", // mandatory review before public use
  "scope", // difficulty depends on scopes requested
  "business", // needs a legal entity, partner programme, size threshold or payment
  "ai-policy", // terms or rate limits that specifically affect AI agents
]);
export type Archetype = z.infer<typeof Archetype>;

export const UseCase = z.object({
  id: z.string().describe("kebab-case id, e.g. 'read-email'"),
  label: z.string().describe("What the agent does, e.g. 'Read & search email'"),
  scopes: z.array(z.string()).describe("Exact scope strings needed"),
  tier: z.string().describe("Provider's own classification, e.g. 'Restricted', 'Sensitive', 'Admin consent', 'Default'"),
  difficulty: z.number().describe("1 (trivial) to 5 (gated / may be impossible)"),
  firstConnection: Timeline.describe("Getting your own account (or test users) connected"),
  production: Timeline.describe("Getting ANY user to connect without warnings or caps"),
  summary: z.string().describe("One or two sentences: what makes this use case easy or hard"),
});
export type UseCase = z.infer<typeof UseCase>;

export const Step = z.object({
  text: z.string().describe("Imperative instruction, e.g. 'Create an OAuth client of type Web application'"),
  who: Who.describe("agent = an AI agent can do it for you (research, drafting, form-filling); you = needs a human (identity, payment, DNS, recording, waiting)"),
  detail: z.string().optional(),
  link: z.string().optional().describe("Deep link to the console page or doc"),
  evidence: Evidence.optional(),
  sources: z.array(Source).optional(),
});
export type Step = z.infer<typeof Step>;

export const Stage = z.object({
  id: z.string(),
  kind: z.enum(["create", "test", "prepare", "review", "production"]),
  title: z.string().describe("Station name, e.g. 'Create the OAuth client'"),
  duration: z.string().describe("e.g. '15 min hands-on' or '2–6 weeks waiting'"),
  appliesTo: z.array(z.string()).describe("Use-case ids this stage applies to; empty array = all use cases"),
  steps: z.array(Step),
  exit: z.string().describe("How you know you're done with this stage"),
});
export type Stage = z.infer<typeof Stage>;

export const Blocker = z.object({
  symptom: z.string().describe("What the developer sees, e.g. 'Google hasn't verified this app' screen"),
  cause: z.string(),
  fix: z.string(),
  escalation: z.string().optional().describe("Who to contact / where to appeal"),
  evidence: Evidence,
  sources: z.array(Source),
});
export type Blocker = z.infer<typeof Blocker>;

export const Requirement = z.object({
  label: z.string().describe("e.g. 'Privacy policy hosted on a verified domain'"),
  who: Who,
  appliesTo: z.array(z.string()).describe("Use-case ids; empty = all"),
  detail: z.string().optional(),
});
export type Requirement = z.infer<typeof Requirement>;

export const OpenQuestion = z.object({
  question: z.string(),
  why: z.string().describe("Why this could not be verified"),
  askWho: z.string().describe("Where to ask, e.g. 'Google OAuth support via Cloud Console'"),
  emailTemplate: z.string().describe("A short ready-to-send message"),
});
export type OpenQuestion = z.infer<typeof OpenQuestion>;

export const Guide = z.object({
  slug: z.string(),
  appName: z.string(),
  provider: z.string().describe("Company, e.g. 'Google'"),
  category: z.string().describe("e.g. 'Email', 'CRM', 'Chat', 'Dev tools'"),
  website: z.string(),
  developerPortal: z.string().describe("URL where the OAuth app is created"),
  oauthSupported: z.boolean(),
  archetypes: z.array(Archetype),
  headline: z.string().describe("One-line verdict for a developer, e.g. 'Ten minutes to build; up to 12 weeks before an AI agent can read history at scale.'"),
  summary: z.string().describe("3–4 sentences on the overall path"),
  defaultUseCase: z.string().describe("id of the most common use case for an AI agent"),
  useCases: z.array(UseCase),
  composio: z.object({
    managedAuth: z.enum(["yes", "no", "unknown"]),
    note: z.string().describe("Whether a developer can start with Composio's managed app and when they need their own"),
  }),
  devLimits: z.array(Claim).describe("What works before approval and its limits"),
  stages: z.array(Stage),
  requirements: z.array(Requirement),
  gotchas: z.array(Claim).describe("Nuances and recent policy changes that could affect setup"),
  blockers: z.array(Blocker),
  agentCan: z.array(z.string()).describe("Concrete things an AI agent can do for the developer"),
  youMust: z.array(z.string()).describe("Things only a human can do"),
  openQuestions: z.array(OpenQuestion),
  lastChecked: z.string().describe("ISO date"),
});
export type Guide = z.infer<typeof Guide>;

/** Added by our pipeline / by hand, not generated by the model. */
export const Verification = z.object({
  origin: z.enum(["verified", "agent"]),
  checkedBy: z.string(),
  claimsChecked: z.number(),
  claimsSupported: z.number(),
  claimsDowngraded: z.number(),
  tested: z.array(z.object({ step: z.string(), result: z.string(), date: z.string(), screenshot: z.string().optional() })),
  corrections: z.array(z.object({ before: z.string(), after: z.string(), why: z.string() })),
});
export type Verification = z.infer<typeof Verification>;

export const StoredGuide = Guide.extend({ verification: Verification });
export type StoredGuide = z.infer<typeof StoredGuide>;
