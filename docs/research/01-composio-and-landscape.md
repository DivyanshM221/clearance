# 01: Composio concepts, managed vs own OAuth apps, and the competitor landscape

Researched 2026-12-05 against the live docs at docs.composio.dev (markdown versions fetched directly) and composio.dev/auth. Bracketed numbers point to the Sources list at the end. Anything not confirmed from a primary page is marked **UNVERIFIED**.

---

## 1. Terminology and how the pieces fit

### Current terms (v3) and their legacy names

Composio's docs include an explicit old-to-current mapping [2]:

| Old term (v1/v2) | Current term | In code |
|---|---|---|
| entity ID | **user ID** | `user_id` |
| actions | **tools** | e.g. `GITHUB_CREATE_AN_ISSUE` |
| apps / appType | **toolkits** | e.g. `github` |
| integration / integration ID | **auth config** / auth config ID | `auth_config_id` (`ac_...`) |
| connection | **connected account** | `connected_accounts` (`ca_...`) |

Note that "App" is a current term again. It now means a catalog grouping of sibling toolkits, such as the Notion app containing `notion` and `notion_mcp` [3].

### Definitions from the glossary [3]

- **Toolkit**: "A collection of related tools for a single external service. Users connect to a toolkit through authentication, and all of its tools execute with the user's credentials."
- **Auth Config**: "A blueprint that defines how authentication works for a toolkit: the auth method (`OAUTH2`, `API_KEY`, `BEARER_TOKEN`, or `BASIC`), scopes, and credentials." A session creates one automatically when it needs one. You create a custom one to use your own OAuth credentials or non-default scopes.
- **Connected Account**: "A stored set of credentials (OAuth tokens or API keys) linked to a userID, created when a user authenticates with a toolkit." Composio refreshes the tokens, and a user can have several connected accounts per toolkit.
- **userID**: "An identifier from your application that Composio uses to scope connected accounts, tool executions, and authorizations. Connections are fully isolated between userIDs."
- **Composio Managed Auth**: "The default mode in which Composio supplies its own OAuth app credentials for each toolkit. It requires no setup."
- **Connect Link**: the hosted page where a user authorizes a toolkit. It is returned as `redirect_url` from `session.authorize()` or `connectedAccounts.link()`.
- **Callback URL** (Composio meaning): where *your user* returns after the flow. This is not the provider redirect URI.
- **DCR OAuth**: Dynamic Client Registration, used by many Provider MCP toolkits. In that case "there is no OAuth app to register" [3].
- **Webhook Endpoint**: an ingress URL "Composio issues per OAuth app" for webhook triggers. With your own OAuth app you sometimes have to register it yourself [3][10].

Only connected accounts in the **ACTIVE** state can execute tools. Other states are INITIATED, EXPIRED, FAILED and INACTIVE [1].

### How a provider OAuth app relates to these objects

```
Provider OAuth app (client_id/secret, scopes, redirect URI, branding, review status)
   │  owned by Composio (managed) or by the developer (custom)
   ▼
Auth config (ac_...)  per toolkit: auth scheme + scopes + which OAuth app's credentials
   │  1 auth config → many connected accounts
   ▼
Connected account (ca_...)  per end user (userID): that user's tokens, issued to that OAuth app's client_id
```

- An auth config points at exactly one set of OAuth app credentials. You need separate auth configs for different OAuth apps, such as one per environment, or for different scopes [1][6].
- A connected account is permanently tied to the auth config, and therefore to the OAuth app, it was created under. "Provider tokens are tied to a specific client ID, so Composio's tokens can't be reused with your app." Moving from the managed app to your own therefore forces every existing user to reconnect, and their triggers have to be recreated [5].
- You can mix approaches per toolkit. A session uses your custom config only for toolkits listed in `authConfigs`. Everything else falls back to managed auth [4].
- Both approaches keep the tokens in Composio's custody. Owning the app changes "app ownership, branding, scopes, and provider quota, not token custody" [4].

**Product implication:** A guide should end with "create a custom auth config with these credentials and pass `ac_...` in the session." The best time to switch is early, because every switch costs the developer one reconnect per user [4][5].

---

## 2. Managed auth vs custom auth (bring your own OAuth app / white-labeling)

### What Composio says

- "A Composio-managed app works in production. Its OAuth app is shared with other Composio customers, so you may run into shared provider rate limits as your usage grows. When you're ready for higher volume, we recommend your own OAuth app." [4]
- With a managed app you skip "the provider's developer portal, client credentials, redirect URIs, and app review" [4].

### When a developer needs their own OAuth app, per Composio [4][6][7]

1. **Branding on the consent screen.** Users see your app's name. Connect Link white-labeling (logo, title, theme, locale) changes only Composio's hosted page, "not the provider's consent screen" [7].
2. **Dedicated rate limits.** Some provider limits apply per OAuth app. With a managed app you share them with other Composio customers [4].
3. **Custom scopes.** On a managed config you can adjust scopes only within what Composio's app is set up to request. "A scope outside that set needs your own app" [4]. For Google, Composio says toolkit defaults "don't establish the managed app's approved scopes". If Google shows "This app is blocked" for a scope, you need your own verified app [9].
4. **Faster polling triggers** [4].
5. **Custom instances**, such as self-hosted or regional variants like a private Salesforce subdomain [4].
6. **Toolkits with no managed app at all** (see the directory below) [4][8].
7. **Production and enterprise needs.** The production-readiness page lists the consent screen, different scopes and "customer-specific OAuth credentials" [6]. HubSpot and Slack add review-related reasons (below).
8. **BYOC deployments** use your own OAuth apps by default, with redirect URIs on your deployment's hostname [7].

API-key toolkits have no consent screen, so white-labeling does not apply to them [7].

### Provider-specific managed-app caveats in the docs

- **Slack:** There are two managed apps. "Standard" is Slack-approved and has higher rate limits, but it does not receive the four message triggers. "Legacy" is not approved, has lower limits and receives every trigger. Workspaces that require Marketplace apps block Legacy. The docs call the workspace's own OAuth app "recommended and safest" [11].
- **HubSpot:** Users see a "Connecting an unverified app" warning on the managed app. "Composio is working on getting the default HubSpot OAuth app approved, but there is no concrete ETA." You also cannot add scopes to the managed app [12].

### The managed OAuth app directory

The directory is at https://docs.composio.dev/toolkits/managed-auth [8]. It lists **only OAuth-capable toolkits**, not API-key, bearer, Basic or no-auth toolkits. It is split into two sections:

- **"Composio-managed OAuth available (139)"**. Samples: Gmail, Google Calendar/Drive/Docs/Sheets/Slides/Super/Ads/Analytics/BigQuery, Slack, Slackbot, GitHub, GitLab, Bitbucket, HubSpot, Salesforce, Notion, Linear, Jira, Confluence, Asana, ClickUp, Monday, Trello, Airtable, Dropbox, Box, Microsoft 365, Outlook, Teams, OneDrive, SharePoint, Excel, Zoom, Zendesk, Intercom, Stripe, QuickBooks, Calendly, Figma, Canva, LinkedIn, Facebook, Instagram, Reddit, YouTube, Discord, many Zoho products.
- **"Bring your own OAuth app (548)"**. About 325 of these 548 are `*_MCP` provider-MCP toolkits. Non-MCP samples: Shopify, Pipedrive, Xero, Workday, ServiceNow, NetSuite, DocuSign, Klaviyo, Freshsales, Front, Gusto, Deel, BambooHR, Datadog, Snowflake, Databricks, MongoDB, PayPal, Razorpay, Ramp, Brex, Google Admin, Google Chat, Google Keep, Google Forms, Google Contacts, Google Tag Manager, Google Merchant Center, LinkedIn Ads, Microsoft Advertising, Microsoft Entra ID, Microsoft Intune, Microsoft Sentinel, Azure DevOps, HighLevel, the Procore family, Smartsheet, Zoom Team Chat, ZoomInfo, Snapchat, eBay, Roblox.
- That makes **687 OAuth toolkits in total. About 80% have no managed app**, or about 65% if MCP toolkits are excluded (139 managed vs 223 non-MCP BYO).
- For a definitive programmatic check, call `GET https://backend.composio.dev/api/v3.1/toolkits/{slug}` and read `composio_managed_auth_schemes`. If it does not contain the OAuth scheme, "register your own OAuth app and supply its client ID and client secret" [8].
- For scale, Composio markets "1,500+ apps/toolkits" overall [13]. Most non-OAuth toolkits are API-key based.

**Product implication:** The guide library's must-have set is the 548 BYO toolkits, especially the roughly 223 non-MCP ones. The second tier is the high-traffic managed toolkits (Google, Slack, HubSpot, Microsoft), where developers outgrow the shared app. `composio_managed_auth_schemes` is a machine-readable signal the agent can use to decide whether a guide is mandatory or optional.

---

## 3. Composio's own per-provider setup docs and the exact redirect URLs

### Two places with per-provider guides

1. **Toolkit pages on docs.composio.dev.** The FAQ section of each toolkit page has "How do I set up custom … OAuth credentials". Examples:
   - Google Super [14] and Gmail [15]: Google Cloud console → enable APIs → Google Auth Platform (Branding, Audience, Data Access, Clients) → Web client → redirect URI → paste into the Composio auth config → connect a test user. They include screenshots, a scope list, and "Testing, publishing, and verification" notes.
   - Slack [11], GitHub [16] and HubSpot [12] have similar FAQ-style sections.
2. **composio.dev/auth/{toolkit}**, titled "OAuth2 Guides | Composio" [17]. The index links about **99** provider guides, for example Gmail, GitHub, Salesforce, Microsoft 365, Linear, Gong, PagerDuty, OneNote, HighLevel Location and Ramp [17][18][19]. They are longer and step-by-step. The Microsoft 365 guide covers Entra app registration, secret expiry (24 months or less), delegated Graph permissions and admin consent (including the customer-tenant `/adminconsent` URL), and ends with a test tool call. It does not cover publisher verification or timelines [18].

The docs' "Create a custom auth config" page sends readers to the per-toolkit pages: "Each toolkit page has setup steps for its provider" [4].

### Redirect / callback URLs (exact)

| URL | Where it appears |
|---|---|
| `https://backend.composio.dev/api/v1/auth-apps/add` | The value the per-toolkit guides tell you to register and to "leave … set" in the auth config: Google Super, Gmail [14][15], Slack [11], GitHub ("Authorization callback URL") [16], HubSpot [12], composio.dev/auth Microsoft 365 [18] |
| `https://backend.composio.dev/api/v3/toolkits/auth/callback` | The current recommended callback in the white-labeling guide: "Register `https://backend.composio.dev/api/v3/toolkits/auth/callback` as the provider's authorized redirect URI. Set this same URL explicitly as `oauth_redirect_uri` in Composio. Some toolkit defaults use the supported legacy callback `/api/v1/auth-apps/add`; don't rely on a default that differs from your provider registration." [7] Also the 302 target for own-domain forwarding [20] |
| Your own domain, e.g. `https://auth.yourapp.com/oauth/callback`, which 302-redirects to the v3 callback while preserving the query string | Recommended for **Google verification**, because "Google makes you verify every domain on your OAuth client in Search Console, and you can't verify composio.dev" [20]. The white-labeling page warns that this does not hide `backend.composio.dev` from the browser, and that your endpoint receives `code`/`state`, so you must not log them [7] |
| BYOC: your deployment's hostname | [7] |

The constant rule is that the provider's registered URI must **exactly** match the auth config's `oauth_redirect_uri`. The dashboard form shows the correct value per toolkit [4][7]. The docs disagree internally: the v1 URL appears in the toolkit pages and the v3 URL on the white-labeling page. A guide generator should therefore tell users to copy whatever their Composio form shows, and should record both URLs.

Related platform facts:
- `connectedAccounts.initiate()` is retired for **managed** OAuth. It returns 400 for new orgs from 2026-05-08 and for all orgs from 2026-07-03. Use `link()` / `session.authorize()` instead. `initiate()` still works for custom OAuth configs [1][7].
- Programmatic creation of custom auth configs is possible, for example one per customer [4].
- Bringing your own app can also require registering a webhook ingress URL for triggers [10].

---

## 4. What Composio says about Google verification, CASA and app review

- **Google toolkit pages** [14][15]:
  - "While an External app is in **Testing**, only test users can connect … Google generally expires their authorizations after seven days."
  - "Publishing doesn't verify the app."
  - "Public apps that request sensitive or restricted scopes generally need Google's OAuth verification. Check Google Auth Platform → Verification Center. Internal apps and apps in Testing can be exempt."
  - "Several default scopes, including `https://mail.google.com/` and `drive`, are restricted. A public app that requests them needs restricted-scope verification, which can include a security assessment if your servers store or transmit that data." The Gmail page also lists `gmail.readonly` as restricted.
- **Migration guide** [5]: "Google requires verification for sensitive and restricted scopes, and the review can take weeks. Submit your app before your planned switch date, and keep users on the managed app until the provider approves it." The checklist requires provider approval for the needed scopes.
- **Controlling scopes** [9]: The Google default scope list is not the managed app's approved list. "Setting `credentials.scopes` … doesn't verify the OAuth app with Google." Contact support to confirm which scopes are approved.
- **Own-domain callback for verification** [20]: covered in section 3.
- **White-labeling** [7]: "Complete any provider verification or publishing requirements before offering it to customers."
- **CASA by name:** No fetched Composio page uses the word "CASA" (**UNVERIFIED** whether any does). They say "security assessment" only. Composio publishes no quantified Google timeline beyond "can take weeks", no CASA vendors or costs, and no demo-video or justification checklist.
- **Other providers:** HubSpot says its review timeline for the managed app is "no concrete ETA … depends on HubSpot" [12]. Slack says the Standard managed app is Slack-approved [11]. The Microsoft guide covers admin consent but not publisher verification [18].

**Gap in Composio's own docs:** The guides cover "create the app" well, with screenshots and exact URLs. They are thin on "get it approved": no timelines, review checklists, demo-video scripts, scope justifications or CASA vendor guidance. That gap is the assignment's opportunity.

---

## 5. Competitor resources

| Vendor | Per-provider OAuth setup guides? | Depth on approval / review |
|---|---|---|
| **Nango** | Yes. A "How to register your own {X} OAuth app" page per API, e.g. Google, Gmail, Google Docs, Sheets and Search Console [21]. Redirect URI `https://api.nango.dev/oauth/callback` | **Deepest found.** A dedicated Google security-review guide covers review types by scope class, steps, the CASA Tier 2 process, vendors and costs (TAC Security $540-$720 as of Aug 2025), and a 14-item checklist. It gives timelines: app verification "< 1 week if you prepare well", verification plus CASA "5-20 days", Google's published "4-6 weeks", and up to one more week after the LoV [22]. **Google only** |
| **Merge** | Yes. Help-center articles "How do I set up my partner credentials for OAuth?" for many HRIS/CRM/ticketing providers: Salesforce, HiBob, Deel, Notion, Pipedrive, Atlassian, Linear and others [23]. Callback `https://app.merge.dev/oauth/callback` (EU: `app-eu.merge.dev`) | Provider-specific notes (HiBob needs a demo video, user guide and app review; Deel apps must be published), but no timelines per search summary (**UNVERIFIED** in detail) |
| **Pipedream Connect** | Mostly generic. One "OAuth clients" doc explains how to bring your own client, and tells you to "locate their documentation and create an OAuth app" yourself [24] | Little to none; it defers to the provider docs |
| **Paragon** | Yes. A per-integration "Setup Guide" for each Google product, Salesforce and so on [25] | Notes that Google verification is needed, and the Google Docs guide requires a redirect page on your own domain for verification. No timelines found (**UNVERIFIED**) |
| **Arcade.dev** | Per-provider "Auth Providers" reference pages, e.g. Google [26] | Recommends your own app for production (branding, rate limits, scopes) and requires a custom user verifier. No review timelines found (**UNVERIFIED**) |

### Gap that remains

- The guides are **static and hand-written**. They cover only the providers each vendor supports and drift as provider consoles change. Composio's own docs disagree about the v1 and v3 callback URL.
- **Approval time is quantified only for Google, and only by Nango** [22]. No vendor publishes comparable numbers for Slack Marketplace, Microsoft publisher verification, HubSpot Marketplace, Salesforce AppExchange, Atlassian, Zoom and so on (**UNVERIFIED** that none exists anywhere; none was found).
- **No vendor separates agent work from human work.** None says which steps an agent could do (filling forms, generating the privacy policy or scope justifications, configuring the auth config through the API) and which need a human (creating a Google account, domain verification, payment for CASA, recording the demo video, answering reviewers).
- **No guide is generated live for an arbitrary toolkit.** With 548 BYO-OAuth toolkits in Composio alone [8], hand-writing all of them does not scale. Composio's composio.dev/auth covers about 99 [17].

---

## Sources

1. Authenticating tools (legacy direct execution): https://docs.composio.dev/docs/tools-direct/authenticating-tools
2. Terminology migration table (appears in the "Notes for AI Code Generators" appendix of every docs .md page), e.g. https://docs.composio.dev/docs/authentication/custom-app-vs-managed-app.md
3. Glossary: https://docs.composio.dev/reference/glossary.md
4. Managed vs custom auth: https://docs.composio.dev/docs/authentication/custom-app-vs-managed-app
5. Move to your own OAuth app (migration guide): https://docs.composio.dev/docs/migration-guide/managed-to-own-app
6. Move from prototype to production: https://docs.composio.dev/docs/production-readiness
7. White-labeling authentication: https://docs.composio.dev/docs/authentication/white-labeling-authentication
8. Managed OAuth apps (directory): https://docs.composio.dev/toolkits/managed-auth (markdown: https://docs.composio.dev/toolkits/managed-auth.md)
9. Controlling scopes / Google scope approvals: https://docs.composio.dev/docs/authentication/controlling-scopes#google-scope-approvals
10. Custom OAuth webhooks: https://docs.composio.dev/docs/setting-up-triggers/custom-oauth-webhooks
11. Slack toolkit: https://docs.composio.dev/toolkits/slack
12. HubSpot toolkit: https://docs.composio.dev/toolkits/hubspot
13. Docs index (1,500+ toolkits claim): https://docs.composio.dev/llms-index.txt
14. Google Super toolkit: https://docs.composio.dev/toolkits/googlesuper
15. Gmail toolkit: https://docs.composio.dev/toolkits/gmail
16. GitHub toolkit: https://docs.composio.dev/toolkits/github
17. Composio OAuth2 Guides index: https://composio.dev/auth
18. Microsoft 365 own-app guide: https://composio.dev/auth/microsoft-365
19. Other examples: https://composio.dev/auth/github, https://composio.dev/auth/salesforce, https://composio.dev/auth/linear
20. Gmail own-app guide (own-domain callback for Google verification): https://composio.dev/auth/gmail
21. Nango: register your own Google OAuth app: https://nango.dev/docs/api-integrations/google/how-to-register-your-own-google-api-oauth-app
22. Nango: Google security review: https://nango.dev/docs/api-integrations/google-shared/google-security-review
23. Merge partner credentials (examples): https://help.merge.dev/articles/7035731-salesforce-how-do-i-set-up-my-partner-credentials-for-oauth, https://help.merge.dev/articles/4654475776-hibob-how-do-i-set-up-partner-credentials
24. Pipedream Connect OAuth clients: https://pipedream.com/docs/connect/managed-auth/oauth-clients
25. Paragon Google Drive setup guide: https://docs.useparagon.com/resources/integrations/google-drive
26. Arcade Google auth provider: https://docs.arcade.dev/en/references/auth-providers/google
