# 03: Devtools and Collaboration Providers: OAuth App Creation and Production Approval

Research date: 2026-12-05. Scope: GitHub, Slack, Notion, Linear, Atlassian (Jira/Confluence), Zoom, HubSpot, Discord, plus short entries for Asana, Airtable, Calendly and Figma.
Use case: an AI agent acting on a user's account through that user's OAuth grant.

**Evidence labels**
- **[Official]**: from the provider's own docs, changelog or staff forum reply.
- **[Community]**: from developer forums, Reddit, dev.to, or third-party integration vendors.
- **[Inferred]**: my synthesis or an educated estimate. Treat it as a hypothesis to verify.

Numbered references such as [S12] point to the Sources list at the end.

---

## Summary table

| Provider | Time to first connection (dev) | Time to production for any user | Hands-on effort | Hardest blocker | Confidence |
|---|---|---|---|---|---|
| **GitHub** | ~10 min | ~10 min. No review. Set the app to public (GitHub App) or simply share it (OAuth App). | Low (30-60 min) | Org owners must approve OAuth Apps when an org has app restrictions on, or approve a GitHub App install/org permissions. Choosing the app type is the real decision. | High |
| **Slack** | ~15 min (your own workspace) | Unlisted distribution: ~1 hour, no review. Marketplace listing: weeks to months, and you need 10+ active workspaces before you can submit. | Unlisted: Low. Marketplace: High (demo video, test accounts, AI disclosures, security). | Since 2025-05-29, unlisted commercial apps get **1 req/min and 15 messages per call** on `conversations.history`/`.replies`. For AI agents this effectively forces Marketplace listing. Real-time Search API is Marketplace/internal only. | High (limits), Medium (timelines) |
| **Notion** | ~10 min | ~10 min. Public connections work for any workspace with no review. An optional Marketplace listing takes 5-10 business days. | Low | Per-user grants: a user shares only the pages they pick. No mandatory review found. | Medium-High |
| **Linear** | ~10 min (workspace admin required) | ~10 min. Flip the app to Public. No review. The integration directory is optional. | Low | Workspace admin needed to create the app and for `actor=app` installs. Refresh tokens are mandatory since 2026-04-01. | Medium-High |
| **Atlassian** | ~15 min (developer mode, creator only) | ~15 min. Turn on the "Enable sharing" toggle. Optional review/approval removes the "not reviewed by Atlassian" warning. | Low-Medium (personal-data declaration, possible Personal Data Reporting API) | Apps are private by default and other users get errors until sharing is on. Rotating refresh tokens. `cloudid` routing. | Medium-High |
| **Zoom** | ~20 min (your own Zoom account only) | **Review is mandatory** for other accounts (besides a time-boxed beta share link). Official target: days. Community reports: 1 week to 3+ months. | High (technical design doc, security review, test plan) | Mandatory Marketplace review including a security audit (OWASP Top 10, least-privilege scopes). Beta sharing needs Zoom's approval and lasts 4 weeks. | Medium |
| **HubSpot** | ~30 min (CLI project, test account) | Up to **25 installs** without a listing (platform 2025.2+). Unlimited needs a Marketplace listing: 3+ active installs, then a review of ~10 business days initially and up to 60 days in total. | Medium-High | 25-install cap until listed (enforced since 2025-09-22). AI connectors must use user-level permissions. | High |
| **Discord** | ~10 min | Bot: immediate up to 100 servers, then verification. User OAuth: immediate, but scopes are thin. | Low (OAuth). Medium-High (verification, privileged intents). | OAuth cannot read a user's messages. Agents must be bots. Self-bots/user tokens are against the ToS. | Medium |
| **Asana** | ~10 min | ~10 min. Set distribution to "Any workspace". No review. The App Directory is optional. | Low | Workspace admins can block apps. Some endpoints lack granular scopes. | Medium |
| **Airtable** | ~10 min | ~30 min. Add ToS URL, privacy policy URL and support email. No review found. | Low | Legal URLs are needed before others can authorize. | Medium |
| **Calendly** | ~10 min (Sandbox app) | ~10 min. Create a separate Production app (HTTPS). No review found. | Low | PKCE (S256) mandatory. One redirect URI per app. The secret is shown once. | Medium |
| **Figma** | ~10 min (private app, own team/org) | **Review mandatory** for public apps. Official 5-10 business days; community reports 2-5+ weeks. | Medium | Review backlog. Apps must be owned by a team/org (since 2025-09). | Medium |

"Time to production" means the calendar time until an arbitrary external user can connect without severe restrictions. It is not the same as being listed in a marketplace.

---

## 1. GitHub (OAuth Apps vs GitHub Apps)

### 1.1 Where to create the app and what it requires
- **OAuth App:** Settings → Developer settings → OAuth Apps → New. It needs an app name, homepage URL and authorization callback URL. [Official] [S1]
- **GitHub App:** Settings (or Org settings) → Developer settings → GitHub Apps → New. It needs a name, homepage URL, callback URL(s), an optional webhook, fine-grained permissions, and a choice of "Only on this account" or "Any account" for where it can be installed. [Official] [S2]
- No company verification, legal URLs or review are required for either type. [Official] [S2] (GitHub Marketplace listing is a separate, optional step.)

### 1.2 What works right away
- **OAuth App:** any GitHub user can authorize it immediately. There is no dev mode. [Official] [S1]
- **Private GitHub App:** only the owning account can install it. "Only members of the organization that owns it can authorize it." [Official] [S2]

### 1.3 Letting any external user connect
- **GitHub App:** make it public, and then "any user on GitHub can install it and authorize it." **No review.** [Official] [S2]
- **OAuth App:** already usable by anyone. **No review.** [Official] [S1]
- **GitHub Marketplace:** optional. Only public apps can be listed. [Official] [S2]

### 1.4 Review and timelines
- None is required. GitHub Marketplace review applies only if you choose to list. [Official] [S2]

### 1.5 Gotchas
- **Permissions:**
  - GitHub Apps have "targeted permissions."
  - "An authorized OAuth app has access to all of the user's or organization owner's accessible resources" (broad `repo` scope).
  - [Official] [S1]
- **Org restrictions:**
  - Under an active OAuth app access policy, "only an organization owner can authorize the installation of an OAuth app." Users can authorize the app, but it can't see that org's private resources until an owner approves. [Official] [S1]
  - GitHub Apps aren't subject to org application policies, but installing one needs an org owner or repo admin, and org permissions need owner approval. [Official] [S1]
- **Token lifetimes:**
  - GitHub App user access tokens expire after **8 hours**. Refresh tokens expire after **6 months**. [Official] [S3]
  - Each refresh invalidates the old pair, so concurrent refreshes can lock the agent out. [Official] [S3] (The race condition is [Inferred].)
  - **From 2027-01-05, newly registered apps on github.com will support only expiring tokens.** [Official] [S3]
- **Who the actions belong to:**
  - A user-to-server token acts "as the user," so actions are attributed to the user (with the app badge). [Official] [S1]
  - Installation tokens (1 h) act as the bot. [Official] [S1]
  - For "act on the user's account," use the user token flow on a GitHub App. [Inferred]
- **Rate limits:**
  - OAuth tokens use the user's 5,000 requests/h. [Official] [S1]
  - GitHub App limits scale with installs. [Official] [S1]
- **Survival when people leave:** a GitHub App stays installed when the installer leaves the org. OAuth app access follows the granting user's access. [Official] [S1]
- **Repo selection:** a GitHub App user token can only touch repos where the app is *installed*. Users often authorize but forget to install the app on the org or repo, so the agent gets 404s. [Inferred, common integration pattern]

### 1.6 What an agent can do vs what needs a human
- **Agent:**
  - Recommend the app type: a GitHub App with user tokens for least privilege, or an OAuth App for the simplest "read everything the user can".
  - Generate the manifest. GitHub Apps support a manifest flow for pre-filled registration.
  - Write the callback code and refresh logic.
- **Human:**
  - Click through registration while logged in (the manifest flow still needs a browser confirmation).
  - Store the private key and client secret.
  - Request org-owner approval in customer orgs.

---

## 2. Slack

### 2.1 Where to create the app and what it requires
- api.slack.com/apps → Create New App, either from scratch or from a manifest. Add bot and/or user scopes, redirect URLs, and event/interactivity URLs. [Official] [S5]

### 2.2 What works right away
- The app can be installed only in the development workspace. [Official] [S5]
- **Internal (single-workspace, customer-built) apps keep the higher limits:** `conversations.history` is Tier 3 (50+/min) with up to 1,000 objects per call. [Official] [S4][S6]

### 2.3 Letting any external user connect
- **Unlisted distribution** (no review):
  1. Open **Manage Distribution**.
  2. Complete the checklist: remove hard-coded info, use an HTTPS redirect, implement OAuth v2.
  3. Click **Activate Public Distribution**.
  - You then get an install URL and an "Add to Slack" button. [Official] [S5]
- **Slack Marketplace** is optional *legally*, but Slack says apps "intended for commercial distribution should be submitted and approved for listing." [Official] [S5]
- **Eligibility to submit:** **≥10 active workspaces** (active in the last 28 days) and **≥20 monthly active users**. [Official] [S7][S8]
- **Workspace admin policies** can block non-Marketplace apps, or require admin approval of install requests. [Official] [S5]

### 2.4 Review requirements and timelines
- **Official timelines:** **preliminary review up to 10 business days**, then **functional review up to 10 weeks** for new submissions (up to 6 weeks for updates). "We are unable to skip or accelerate the review process." Resubmitting during the preliminary stage resets your queue position. [Official] [S7]
- **Required for review:** [Official] [S7][S8]
  - a demo video showing install, OAuth, end-to-end use and uninstall
  - test accounts with dummy data, including credentials for your own service
  - per-scope justifications, covering only features that exist now
  - a public landing page, support page and privacy page
  - the app must be fully functional (no beta)
  - Reviewers cannot access Slack workspaces, so you must let them install the app themselves.
- **AI-specific requirements:** [Official] [S8]
  - Disclose the LLM model, data retention, and data tenancy/residency.
  - Add a "may produce inaccurate output" disclaimer.
  - "DON'T use Slack data to train LLMs."
  - Store metadata only and fetch data in real time ("zero-copy").
  - The agent container needs a paid plan, but the app must still work on free plans.
  - Apps that "provide only an MCP server without in-Slack functionality" are **ineligible**.
  - Apps that export or back up message data are ineligible.
- **Effort split:**
  - Hands-on: ~3-7 days for the video, policies, test accounts, security hardening and scope trimming. [Inferred]
  - Waiting: ~2-12 weeks, per the official maxima. [Official] Plus the time to reach 10 active workspaces first. [Inferred]
  - I found no reliable recent community timelines. [Uncertain]

### 2.5 Gotchas
- **Rate-limit and API-terms change, 2025-05-29:** [Official] [S4]
  - For *commercially distributed non-Marketplace apps*, `conversations.history` and `conversations.replies` dropped from Tier 3 to **Tier 1: 1 request/minute, with `limit` default and max of 15 objects**.
  - It applies immediately to apps created on or after 2025-05-29 and to **new installs** of existing unlisted apps.
  - The new API terms took effect 2025-06-30 for apps created before 2025-05-29.
  - Marketplace apps and internal customer-built apps are exempt.
  - Slack's stated reason: preventing bulk exfiltration by unvetted apps. [Official] [S4]
  - **Uncertain:** a dev.to article (Mar 2026) claims the grace period for *existing installs* ended **2026-03-03**. [Community] [S9] Glean's connector docs also reference 2026-03-03 as a cutoff for legacy indexing connectors. [Community/vendor] [S10] I could not confirm this on Slack's own pages, and the method reference page still shows "Tier 3" generically. [Official] [S6]
- **Real-time Search API** (`assistant.search.context`): [Official] [S11][S12]
  - It went GA on **2026-02-17**, alongside the Slack MCP server.
  - Available **only to Marketplace-published and internal apps**.
  - Meant to be called in response to user actions.
  - This is the sanctioned path for AI agents to read Slack content.
- **Takeaway:** an AI agent that reads message history at any useful volume effectively **needs Marketplace approval**. Unlisted distribution is fine only for pilots or write-mostly agents. [Inferred, from S4/S5/S11]
- **Locked after listing:** published apps are locked. Scope or feature changes need resubmission and a staging app. [Official] [S7]
- **Restricted scopes:** `admin.*` and other restricted scopes are not approved outside partner programs. [Official] [S8]

### 2.6 What an agent can do vs what needs a human
- **Agent:**
  - Generate the app manifest.
  - Implement OAuth v2 with `state`, signing-secret verification and TLS 1.2+.
  - Draft scope justifications, the privacy policy sections and AI disclosures.
  - Script the demo video storyboard.
  - Track the 10-workspace / 20-MAU eligibility.
- **Human:**
  - Record the demo video.
  - Provision test accounts.
  - Recruit 10 active workspaces.
  - Accept legal terms.
  - Answer reviewer feedback.
  - Own the support SLA (2 business days). [Official] [S8]

---

## 3. Notion (public integrations / connections)

### 3.1 Where to create the app and what it requires
- Developer portal (app.notion.com/developers/connections) → new connection → OAuth configuration with redirect URI(s) and **installation scope** ("Any workspace" for public). [Official] [S13]
- The installation scope "can't be changed after creation." [Official] [S13]
- Earlier versions of the docs had the public-integration form ask for company name, website, privacy policy, terms of use and support email. The current page does not list them. [Inferred / uncertain; verify in the UI]

### 3.2 What works right away
- **Internal connection:** one workspace, a single token, and not eligible for the Marketplace. [Official] [S14]

### 3.3 Letting any external user connect
- A public connection works for any workspace **immediately**: "Marketplace submission or review is not required." [Official] [S13]
- Each user authorizes individually and picks the pages/databases to share. The token is per authorization (`bot_id`) and includes a refresh token. [Official] [S13]

### 3.4 Review and timelines
- **Marketplace listing:** optional. Notion says to "expect to hear back… within 5-10 business days." [Official] [S15]
  - Required: listing name/description, category, images and logo. [Official] [S15]
  - No separate developer security review is documented. [Official, absence] [S15]
- Notion's "Security Review" via a Conveyor portal is for *customers evaluating Notion*, not for app developers. [Community/Inferred] [S16]
- **Effort split:** hands-on ~1-2 h for OAuth, plus ~half a day for a listing. Waiting: 0 days to production, 1-2 weeks for a listing. [Inferred]

### 3.5 Gotchas
- **Page access:** the agent sees only the pages the user shared during OAuth. Users often share too little, so the agent appears "broken." [Official mechanism, S13; UX issue Inferred]
- **Admin controls:** Enterprise admins can restrict connection installs. [Community] [S16]
- **Naming:** the docs mix "connection" and "integration." [Official] [S13][S14]

### 3.6 What an agent can do vs what needs a human
- **Agent:** write the OAuth and refresh code, and draft the listing copy.
- **Human:** create the connection in the portal, upload brand assets, and submit the listing.

---

## 4. Linear

### 4.1 Where to create the app and what it requires
- linear.app/settings/api/applications/new, or a URL-parameter/JSON **OAuth app manifest**. [Official] [S17][S18]
  - Required fields: developer name, client name, client URI, ≥1 redirect URI. [Official] [S18]
  - You must be a **workspace admin** to create and manage OAuth apps. [Official/Community via search summary] [S17][S19]
  - Linear recommends a dedicated workspace for the app. [Official] [S17]

### 4.2 What works right away
- `distribution` defaults to `private`, which limits the app to the current workspace. [Official] [S18]

### 4.3 Letting any external user connect
- Set distribution to `public` (the "Public" toggle). **No review is documented.** [Official, absence] [S18]
- The integration directory listing is optional. You submit it by form plus email to integrations@linear.app. [Official] [S19]
- Agents API distribution "requires submitting it to Linear's integration directory," per the agents page. [Official] [S20] [Uncertain whether this is mandatory or only for discoverability]

### 4.4 Review and timelines
- No official review SLA was found for the directory. [Uncertain]

### 4.5 Gotchas
- **Refresh tokens are mandatory since 2026-04-01:** [Official] [S17]
  - All OAuth apps were migrated to refresh tokens.
  - Access tokens last 24 h.
  - Refresh tokens last 30 days from issuance; each refresh returns a new 30-day token, and API calls don't extend it.
- **`actor=app`** creates resources as the app (for agents). It needs admin consent and still needs refresh tokens. [Official] [S17][S20]
- **App-actor-only scopes:** `app:mentionable`, `app:assignable`, `customer:*`, `initiative:*`. [Official] [S17]
- **`admin` scope:** user actor only. [Official] [S17]
- **Multiple workspaces:** use `prompt=consent` to let users connect several workspaces. [Official] [S17]

### 4.6 What an agent can do vs what needs a human
- **Agent:** generate the manifest URL (pre-filled form), write the OAuth and refresh logic, and draft directory copy.
- **Human:** an admin clicks create, plus the admin consent for `actor=app`.

---

## 5. Atlassian (Jira / Confluence, OAuth 2.0 3LO)

### 5.1 Where to create the app and what it requires
- developer.atlassian.com/console → Create → **OAuth 2.0 integration**. Choose an account-level or resource-level grant. [Official] [S21]
- Authorization → OAuth 2.0 (3LO) → Configure the callback URL. [Official] [S21]
- Permissions: add the Jira/Confluence APIs and their scopes. [Official] [S21]

### 5.2 What works right away
- "When you create an OAuth 2.0 (3LO) app, it's private by default." Only the creator can install it, and they see a developer-mode warning. **Other users' URLs fail, even on the same site.** [Official] [S22][Community] [S23]

### 5.3 Letting any external user connect
1. Open Distribution → **Enable sharing**. [Official] [S22]
2. Fill in vendor name, privacy policy URL, and the **personal data declaration** ("Select Yes if you copy and store personal data associated with user references… or cache data for longer than 24 hours"). [Community quote of the console UI] [S23][S24]
3. Copy the authorization URL and distribute it. [Official] [S22]

- **No review is required** to share. [Official] [S22]
- Without approval, users see that the app "has not yet been reviewed by Atlassian." To remove the warning, follow the Marketplace listing steps. "You don't need an informative Atlassian Marketplace listing to submit your integration for approval." [Official] [S21][S22]
- Older guidance (2020-2021) said a support ticket was needed to enable sharing. That appears outdated. [Community] [S25]

### 5.4 Review and timelines
- Approval is **optional** and only removes the warning. No public SLA was found. [Uncertain]
- Marketplace listings for 3LO apps are informational only. [Official] [S22]

### 5.5 Gotchas
- **Personal data reporting:** if you store Atlassian account IDs or personal data, you must periodically report them via the **Personal Data Reporting API** (`report:personal-data` scope). [Official] [S24]
- **Rotating refresh tokens** (`offline_access`): [Official] [S21]
  - 90-day inactivity expiry.
  - Each refresh invalidates the previous token.
  - 10-minute reuse window.
- **Routing:** call `accessible-resources` to get the `cloudid`, then call `api.atlassian.com/ex/jira/{cloudid}/...`. [Official] [S21]
- **Installs are per user:** each user must consent. Site admins can only uninstall the app wholesale. [Official] [S21][S22]
- **Scope changes** force re-consent. [Official] [S22]
- **Shared ownership:** multi-user ownership of 3LO apps was added in March 2026. [Official, via changelog search summary] [S26]
- **Open issue:** a July 2026 thread reports "failed to retrieve client" for non-contributors even with sharing on. [Community, title only] [Uncertain]

### 5.6 What an agent can do vs what needs a human
- **Agent:** write the OAuth code, cloudid resolution, rotating-refresh storage and the personal-data reporting job, and draft the privacy policy.
- **Human:** use the console UI (sharing toggle, declarations) and optionally request approval.

---

## 6. Zoom (Marketplace general apps)

### 6.1 Where to create the app and what it requires
- marketplace.zoom.us → Develop → Build App → **General app** (user-managed or admin-managed). Separate development and production credentials are generated. [Official] [S27]
- Before you can publish, the build flow also asks for: [Official] [S28][S29]
  - a listing (description, links to ToS, privacy policy, support and documentation)
  - a **Technical Design** section covering architecture, security controls and scope data usage

### 6.2 What works right away
- Users in **your own Zoom account** can install via the authorization URL with development credentials. "Private apps… don't require the standard Marketplace review." [Official] [S28]

### 6.3 Letting any external user connect
- **Beta sharing:** [Official] [S30]
  - You must "Request to Share," and Zoom takes up to 3-4 business days to respond.
  - It covers "a limited number of users outside your Zoom account" (number undefined).
  - A **4-week** window, plus two possible 4-week extensions.
  - You cannot present the app publicly as a Zoom integration.
- **Public (or unlisted public) app:** "External users can find the app only after it passes Zoom's review process." [Official] [S28]
- **So review is effectively mandatory** for production use by other accounts. [Official] [S28][S29]

### 6.4 Review and timelines
- **Phases:** [Official] [S29]
  - completeness and branding
  - functionality, usability and compliance
  - security: OWASP Top 10, least-privilege scopes, web scanning, manual testing, vulnerable libraries
- **Official timeline:** none is fixed. Review time "varies based on app quality…" [Official] [S29]
  - A Zoom developer blog says "within 5 business days" for a first response. [Official, undated] [S31]
  - An older forum note says ~7 business days. [Community] [S32]
- **Community reports:** [Community]
  - A Sept 2025 app was told it would be approved within a week. After a security-fix resubmission there was no response until it was confirmed approved on 2025-12-11 (~3 months). [S33]
  - 2026 threads report "approved but no publish button." [S32]
- **Effort split:**
  - Hands-on: ~2-5 days for the technical design doc, test plan, security fixes and listing. [Inferred]
  - Waiting: 1-4 weeks typical, with long tails of 3 months or more. [Inferred from S31-S33]

### 6.5 Gotchas
- Unused scopes get flagged, so request the minimum. [Official] [S29]
- Changing the management type (user vs admin) requires re-confirming scopes. [Official] [S27]
- Published apps are monitored, and Zoom can pull an app during remediation. [Official] [S29]

### 6.6 What an agent can do vs what needs a human
- **Agent:** draft the technical design doc, test plan, scope justifications and listing copy, and pre-scan the app for OWASP issues.
- **Human:** submit the app, manage the Zoom developer account role, respond to the security reviewer, and request beta sharing.

---

## 7. HubSpot (Developer Platform 2025.2+)

### 7.1 Where to create the app and what it requires
- Use a developer account plus the HubSpot CLI: `hs account auth`, then `hs project create`, choosing distribution `marketplace` (with `auth.type: oauth`) or private. [Official] [S34][S35]
- Then `hs project upload`. Test in a developer test account. [Official] [S34]

### 7.2 What works right away
- **Private distribution OAuth:** up to **10** customer portals, or **100** for Solutions Partners. [Official] [S36]
- **Static-auth private apps:** 1 portal. [Official] [S36]

### 7.3 Letting any external user connect
- **Marketplace distribution apps (unlisted):** **capped at 25 installs** until the listing is approved. [Official] [S36]
  - This applies to apps created or migrated on 2025.2. Enforced since **2025-09-22**; platform 2025.2 launched 2025-09-03.
  - Migrating a legacy public app with more than 25 installs auto-enforces the cap.
- **Marketplace listing** removes the cap ("unlimited accounts"). [Official] [S36]
- **So for broad production use, the listing is effectively mandatory.** [Inferred from S36]

### 7.4 Review and timelines
- **Listing prerequisites:** [Official] [S37]
  - **≥3 active unique installs**: unaffiliated production accounts with successful activity in the last 30 days
  - every requested scope used
  - public setup documentation
  - live ToS and privacy policy
  - ≥1 support contact
  - pricing matching your website
- **AI connectors** (apps that mainly connect HubSpot to generative AI tools) "must require user-level permissions" or be built with HubSpot's MCP Server. [Official] [S37]
- **Timeline:** "initial review within 10 business days"; "the entire app review and feedback process should take no more than 60 days." Only one submission at a time; other submissions are auto-rejected. [Official] [S37]
- **Effort split:**
  - Hands-on: ~3-5 days for setup docs, listing copy and scope audit. [Inferred]
  - Waiting: 2-9 weeks, plus the time to get 3 real installs. [Inferred]

### 7.5 Gotchas
- **The cap:** the 25-install cap is the major blocker. Community threads show confusion, and HubSpot tells partners to file support tickets. [Community] [S38]
- **App types:** legacy "public apps" and project-based apps differ, and migrating triggers the cap. [Official] [S36]

### 7.6 What an agent can do vs what needs a human
- **Agent:** run the CLI scaffolding (`app-hsmeta.json`), audit scopes, and write setup documentation from a template.
- **Human:** log into the developer account, recruit 3 real customers, and handle submission and review feedback.

---

## 8. Discord

### 8.1 Where to create the app and what it requires
- Developer Portal → New Application. Get the client ID and secret, and set redirect URIs. [Official] [S39]

### 8.2 What works right away
- **User OAuth** (`identify`, `email`, `guilds`, etc.) works for any user immediately. [Official] [S39]
- **Bots:** anyone with the invite URL can add a bot if "Public Bot" is on. [Official] [S39]

### 8.3 Letting any external user connect
- **User OAuth:** no review for standard scopes. [Official] [S39]
- **Approval-gated scopes** (`rpc*`, `dm_channels.read`, `voice`, `applications.builds.upload`, etc.) need Discord partner approval. [Official] [S39]
- **Bots:** **verification is required to exceed 100 servers.** [Official, 2020 blog; Inferred still current] [S40]
  - Privileged-intent review (Message Content, Members, Presence) was historically tied to 75+ servers. [Official, 2020] [S40]
  - Newer guidance reportedly ties intent review to 10,000 unique users with a 90-day application window. [Official per search summary, unverified directly] [S41] [Uncertain]

### 8.4 Review and timelines
- Verification needs team or owner identity verification. Timelines vary and I found no reliable current figures. [Uncertain]

### 8.5 Gotchas
- **No user-message access:** Discord user OAuth cannot read a user's DMs or messages. `messages.read` is local-RPC only. [Official] [S39]
- **Self-bots and user-token automation violate the ToS.** [Inferred / well known]
- **So "acting on a user's account" is mostly impossible.** Agents run as bots in servers. [Inferred]
- **Elevated-permission bots** need owner 2FA when added to servers that require server-wide 2FA. [Official] [S39]

### 8.6 What an agent can do vs what needs a human
- **Agent:** generate invite URLs and permission integers, and write slash commands.
- **Human:** identity verification and intent justification.

---

## 9. Asana (short)
- **Create:** My apps (app.asana.com/0/my-apps) → Create new app. Register scopes in the console; unregistered scopes return `forbidden_scopes`. [Official] [S42]
- **Distribution:** "Specific workspaces" or "Any workspace." [Official] [S43]
  - "Any workspace" lets any user authorize with **no review**.
  - The App Directory requires "Any workspace."
- **Tokens:** access tokens last 1 h; refresh tokens are long-lived. [Official] [S42]
- **Gotchas:**
  - Workspace admins can approve or block apps. [Official] [S43]
  - Some endpoints lack scopes and need "Full permissions." [Official] [S42]
- **Agent vs human:** the agent can do nearly everything except clicking create and storing the secret.

## 10. Airtable (short)
- **Create:** airtable.com/create/oauth → Register new OAuth integration (name, redirect URL, scopes, optional client secret). [Official] [S44]
- **Going to production:** others can authorize only after you set a **privacy policy URL and ToS URL** (the docs also say to add a support email). [Official] [S44][S45]
- **Review:** none documented. [Official, absence]
- **Gotchas:**
  - Client secrets cannot be recovered; regenerating one breaks in-flight authorizations. [Official] [S44]
  - PKCE is used in Airtable's OAuth. [Inferred; verify in the OAuth reference]

## 11. Calendly (short)
- **Create:** Profile → Developer tools (or developer.calendly.com) → OAuth apps → Create. [Official] [S46]
  - Fields: name, **exactly one** redirect URI, environment (**Sandbox** or **Production**), and ≥1 scope.
- **Environments:** Sandbox allows `http://localhost`; Production needs HTTPS. Use separate apps for each. [Official] [S46]
- **Review:** none documented. [Official, absence]
- **Gotchas:**
  - **PKCE S256 is mandatory.** [Official] [S46]
  - The client secret and webhook signing key are shown once. [Official] [S46]
  - Developer account migration means some users won't see the menu yet. [Official] [S46]

## 12. Figma (short)
- **Create:** figma.com/developers/apps → Create a new app. The app must belong to a **team or organization**; it starts as a draft. [Official] [S47]
- **Private apps:** no review, but usable only for members of the associated team/org. The docs are somewhat contradictory on this. [Official] [S47]
- **Public apps:** **review required** before authorizing any users. Provide testing instructions and follow the Community app review guidelines. [Official] [S47][S48]
- **Re-publish deadline:** apps created before 2025-09-23 had to be re-published by **2025-11-17**. [Official] [S48]
- **Timeline:**
  - The submission page says 5-10 business days. [Official, per forum quote]
  - Community: a submission of 2026-03-13 was still pending on 2026-04-16 (~5 weeks); staff cited "high volume." [Community] [S49]
  - Rejections often cite reviewers being unable to complete the OAuth flow. [Community] [S50]
- **Tokens:** access tokens last 90 days by default; auth codes expire after 30 s. [Official] [S47]

---

## Cross-provider takeaways for the product

1. **Three tiers of friction** [Inferred]:
   - **Self-serve, no review:** GitHub, Notion, Linear, Asana, Airtable, Calendly, Atlassian (sharing toggle), and Discord user OAuth.
   - **Soft-capped until listed:** HubSpot (25 installs), and Slack (unlisted apps work, but are throttled for history reads).
   - **Hard review before external users:** Zoom and Figma (public).
2. **Slack is the trickiest for AI agents.** Unlisted is technically "production," but its read limits make agents non-viable. Plan for the Marketplace, which needs 10 active workspaces and 20 MAU, has a review of up to ~12 weeks, and treats MCP-only apps as ineligible. [Official S4/S7/S8; synthesis Inferred]
3. **Rotating refresh tokens are now the norm.** GitHub (8 h / 6 mo, and expiring-only for new apps from 2027-01-05), Atlassian (rotating, 90-day idle), and Linear (30-day refresh since 2026-04-01) all require single-flight refresh logic. [Official S3/S21/S17]
4. **Agents can automate** code, manifests, scope minimization, policy drafts, setup docs and demo scripts.
5. **Humans are always needed for** logged-in console clicks, legal acceptance, test-account provisioning, recording videos, recruiting the initial installs that Slack and HubSpot require, and reviewer back-and-forth.

---

## Sources
- [S1] GitHub: About GitHub Apps and OAuth apps: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps
- [S2] GitHub: Making a GitHub App public or private: https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/making-a-github-app-public-or-private
- [S3] GitHub: Refreshing user access tokens: https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/refreshing-user-access-tokens
- [S4] Slack changelog: Rate limit changes for non-Marketplace apps (2025-05-29): https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps ; FAQ: https://api.slack.com/changelog/2025-05-terms-rate-limit-update-and-faq
- [S5] Slack: Distribution: https://docs.slack.dev/distribution
- [S6] Slack: conversations.history reference: https://docs.slack.dev/reference/methods/conversations.history ; Rate limits: https://docs.slack.dev/apis/web-api/rate-limits
- [S7] Slack Marketplace review guide: https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide
- [S8] Slack Marketplace app guidelines and requirements: https://docs.slack.dev/slack-marketplace/slack-marketplace-app-guidelines-and-requirements
- [S9] dev.to: "Slack just throttled your OpenClaw agent" (Mar 2026): https://dev.to/helen_mireille_47b02db70c/slack-just-throttled-your-openclaw-agent-you-probably-havent-noticed-yet-d4
- [S10] Glean: Slack connector changes: https://docs.glean.com/connectors/native/slack/about/slack-connector-changes
- [S11] Slack: Real-time Search API: https://docs.slack.dev/apis/web-api/real-time-search-api
- [S12] Slack changelog: Slack MCP server and RTS API GA (2026-02-17): https://docs.slack.dev/changelog/2026/02/17/slack-mcp
- [S13] Notion: Authorization: https://developers.notion.com/docs/authorization
- [S14] Notion: Getting started: https://developers.notion.com/docs/getting-started
- [S15] Notion: Marketplace listing: https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing
- [S16] Notion security / agent connections: https://www.notion.com/help/security-best-practices-for-agent-connections ; https://nhimg.org/notion-security-guide
- [S17] Linear: OAuth 2.0 authentication: https://linear.app/developers/oauth-2-0-authentication
- [S18] Linear: OAuth app manifests: https://linear.app/developers/oauth-app-manifests
- [S19] Linear: Integration directory: https://linear.app/developers/integration-directory
- [S20] Linear: Agents: https://linear.app/developers/agents
- [S21] Atlassian: OAuth 2.0 (3LO) apps: https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/
- [S22] Atlassian: Managing OAuth apps: https://developer.atlassian.com/cloud/oauth/getting-started/managing-oauth-apps/
- [S23] Atlassian community: Do I need to list my 3LO app on Marketplace? https://community.developer.atlassian.com/t/do-i-really-need-to-list-my-oauth-2-0-3lo-app-on-marketplace-to-share-with-other-people/69937
- [S24] Atlassian: User privacy developer guide: https://developer.atlassian.com/cloud/jira/platform/user-privacy-developer-guide/ ; community: https://community.developer.atlassian.com/t/do-i-have-to-implement-personal-data-reporting-in-my-oauth2-app/54402
- [S25] Atlassian community (older): https://community.developer.atlassian.com/t/oauth-2-0-3lo-public-distribution-how-to-get-approval-to-make-private-app-public/36168
- [S26] Atlassian OAuth changelog: https://developer.atlassian.com/cloud/oauth/changelog/
- [S27] Zoom: Create OAuth/general apps: https://developers.zoom.us/docs/build-flow/create-oauth-apps/ ; quick start: https://developers.zoom.us/docs/build-flow/quick-start-guide/
- [S28] Zoom: App distribution: https://developers.zoom.us/docs/distribute/
- [S29] Zoom: App review process: https://developers.zoom.us/docs/distribute/app-review-process/
- [S30] Zoom: Sharing private and beta apps: https://developers.zoom.us/docs/distribute/sharing-private-and-beta-apps/
- [S31] Zoom developer blog: How long does app review take: https://developers.zoom.us/blog/how-long-does-app-review-take/
- [S32] Zoom dev forum, App Submission category: https://devforum.zoom.us/c/marketplace/submission/40 ; https://devforum.zoom.us/t/oauth-app-publishing-timelines/13132
- [S33] Zoom dev forum: Zoom app approval timeline (2025): https://devforum.zoom.us/t/zoom-app-approval-timeline/137039
- [S34] HubSpot: Create an app: https://developers.hubspot.com/docs/apps/developer-platform/build-apps/create-an-app
- [S35] HubSpot: App configuration: https://developers.hubspot.com/docs/apps/developer-platform/build-apps/app-configuration
- [S36] HubSpot changelog: New marketplace distribution app install limits: https://developers.hubspot.com/changelog/new-marketplace-distribution-app-install-limits
- [S37] HubSpot: App Marketplace listing requirements: https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements
- [S38] HubSpot community: New Marketplace Distribution App Install Limits: https://community.hubspot.com/t/new-marketplace-distribution-app-install-limits/139886
- [S39] Discord: OAuth2: https://docs.discord.com/developers/topics/oauth2
- [S40] Discord blog: The future of bots on Discord (2020): https://discord.com/blog/the-future-of-bots-on-discord
- [S41] Discord: Privileged intent review: https://docs.discord.com/developers/gateway/getting-started-with-privileged-intent-review ; https://support-dev.discord.com/hc/articles/40281523410967
- [S42] Asana: OAuth: https://developers.asana.com/docs/oauth
- [S43] Asana: Manage distribution: https://developers.asana.com/docs/manage-distribution
- [S44] Airtable: OAuth integrations: https://airtable.com/developers/web/guides/oauth-integrations
- [S45] Airtable: OAuth reference: https://airtable.com/developers/web/api/oauth-reference
- [S46] Calendly: Creating an OAuth app: https://developer.calendly.com/creating-an-oauth-app
- [S47] Figma: OAuth apps: https://developers.figma.com/docs/rest-api/oauth-apps/
- [S48] Figma: Republish OAuth apps: https://developers.figma.com/docs/rest-api/republish-oauth-apps
- [S49] Figma forum: How long does it take for a Figma OAuth app to get approved: https://forum.figma.com/ask-the-community-7/how-long-does-it-take-for-a-figma-oauth-app-to-get-approved-52433
- [S50] Figma forum: OAuth app review threads: https://forum.figma.com/report-a-problem-6/oauth-app-review-pending-for-over-5-weeks-request-for-help-frameparcel-60429

### Known gaps and uncertainty
- **Slack:** whether existing unlisted installs lost their grandfathering on 2026-03-03. Community claim only.
- **Notion:** the current required fields when creating a public connection.
- **Discord:** current verification and intent thresholds. The 2020 blog and 2026 guidance conflict.
- **Atlassian:** the timeline for optional approval of 3LO apps.
- **Linear:** whether directory submission is mandatory for agent distribution.
- **Reviews:** few recent Reddit or HN first-hand timelines turned up for the Slack, HubSpot and Atlassian reviews.
