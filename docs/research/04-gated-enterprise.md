# 04 — Gated & Enterprise OAuth Providers: App Creation → Production Approval

Research date: **2026-12-05**. Scope: Salesforce, LinkedIn, X/Twitter, Spotify, Intuit QuickBooks Online, Xero, Shopify, TikTok, Dropbox, Stripe.
Purpose: give developers building AI agents (which act on users' accounts) a realistic picture of how to create each provider's OAuth app and get it to "any user can connect" status.

**Evidence labels:** **[Official]** = provider docs/blog/changelog. **[Community]** = forums, Reddit/HN/Stack Overflow, third-party integrator blogs, press. **[Inferred]** = my reasoning from the sources; not stated anywhere directly.
**Confidence:** High = several official sources agree and are current; Medium = official but partly dated, or official plus community gaps; Low = mostly community or conflicting.

Some official pages could not be fetched during research. Salesforce Help/admin blog returned 403, Intuit and Xero docs are JS-rendered, and TikTok developer docs returned 503. For those providers, facts come from search-indexed snippets of the official pages or from integrator write-ups, and are labeled that way.

---

## Summary table

| Provider | Time to first connection | Time to production (any user) | Hands-on effort | Hardest blocker | Cost | Confidence |
|---|---|---|---|---|---|---|
| **Salesforce** | 30–60 min (Developer Edition org + External Client App) | Days for a single-org/internal integration. **6–12+ weeks** for AppExchange (4–6 wk official review, and most fail the first round). | 1–2 days for the ECA. 1–3 weeks to prepare for security review. | Spring '26 blocks new Connected Apps by default, and the Sept 2025 rules block uninstalled apps, so multi-org distribution now pushes toward 2GP packaging plus install in each customer org. | Free dev org. Security review fee about $999 (older docs say $2,550). Free listings exempt. Partner program fees not verified. | Medium |
| **LinkedIn** | 15–30 min (needs a LinkedIn Page; OIDC + Share on LinkedIn are self-serve) | Instant for OIDC/`w_member_social`. Weeks to months for Community Management (Dev tier, then a separate Standard tier review). Advertising and SNAP are partner-gated. | Low for open products. Days for CMA (legal entity, verification, screencast). | Community Management and Marketing APIs only go to registered legal entities, with LinkedIn deciding "at its discretion". A rejection means creating a new app. | Free | Medium-High |
| **X / Twitter** | 10–20 min plus buying credits | No review. Production equals paying per call (pay-per-use since about Feb 2026). | Low | Cost per call ($0.005 per post read, $0.015 per post write), plus a 3M post-read monthly cap before Enterprise | Prepaid credits. No minimum. | High (pricing) / Medium (onboarding) |
| **Spotify** | 15 min, but **owner needs Premium**. 5 allowlisted users. | **Effectively closed** to small apps. Extended quota needs an organization, at least 250k MAU and a launched service. Review takes up to 6 weeks. | Low for dev mode. High for extended quota. | 250k MAU threshold (since May 15, 2025). Dev mode restricted to non-commercial use (Feb 2026). | Free (plus the owner's Premium subscription) | High |
| **QuickBooks Online** | 20–40 min (sandbox company with dev keys) | Hours to a few days officially ("usually fast"). Community reports weeks to months when stuck. | 0.5–1 day (questionnaire, EULA/privacy, connect/disconnect URLs) | Production key questionnaire plus app assessment. Read-API metering since Nov 2025. | Builder tier free (500k CorePlus reads per month, hard cap). Silver $300/mo and up. | Medium |
| **Xero** | 15–30 min | Starter allows 5 connections free. Up to 50 connections means paying $35 AUD/mo with no certification. Beyond 50 requires **App Certification** (Plus). | Low until 50 connections. Weeks for certification. | Connection caps per tier (5/50/1,000/10,000). Certification at Plus. **Ban on using API data to train AI/ML.** | $0 / $35 / $245 / $1,445 AUD per month, Enterprise POA | High (pricing) / Medium (cert timelines) |
| **Shopify** | 30–60 min (Dev Dashboard app on a dev store) | Custom distribution: immediate, but one store (or one Plus org). Public/App Store: **2 weeks officially, often 3 weeks to 4+ months** in 2026 reports. | 1–3 days for a custom app. 1–3 weeks to prepare for App Store review. | App Store review queue, plus protected customer data (Level 2) review for name, email, phone or address | Free to build. One-time App Store registration fee (amount not verified). | Medium-High |
| **TikTok** | 1–2 h (sandbox, Login Kit) | Several days to 2 weeks for app review (scope grant). The separate Content Posting **audit** has no published SLA (est. 2–6 weeks). | 1–3 days (demo video, compliant posting UX) | Unaudited clients can only post `SELF_ONLY` to private accounts, with 5 users per 24h. Strict UX rules. | Free | Medium-Low (docs unreachable during research) |
| **Dropbox** | 10 min | Dev mode allows up to 500 users. At 50 linked users you have **2 weeks** to win production approval, or new links freeze. Review is typically days (Community). | Low | The 50-user trigger and freeze, plus branding and least-privilege review | Free | High |
| **Stripe** | 30–60 min (Stripe App + external test link, up to 25 testers) | Marketplace review: **4 business days** to decision (official) | 1–3 days (manifest, listing, test creds) | Live public OAuth links only work after Marketplace publication. One app per account. | Free | High |

---

## 1. Salesforce

### 1.1 Where to create the app and what creation requires
- **New default: External Client Apps (ECAs).** From **Spring '26**, Salesforce **disables creation of new Connected Apps by default in all orgs**, through both the UI and the Metadata API. The only exception is creation via package installation. Existing Connected Apps keep working. [Official] (Salesforce architect blog, [spring-26-release-architect-highlights](https://www.salesforce.com/blog/spring-26-release-architect-highlights/); developer docs: "You can continue to use existing connected apps during and after Spring '26… If you must continue creating connected apps, contact Salesforce Support", [Connected Apps – pkg guide](https://developer.salesforce.com/docs/platform/pkg1-dev/guide/connected-apps.html))
- Re-enabling Connected App creation requires a Salesforce Support case that enables an org permission, once per org. [Official/Community] ([Trailblazer thread](https://trailhead.salesforce.com/trailblazer-community/feed/0D5KX00000mkYYK0A2); [architect blog](https://www.salesforce.com/blog/spring-26-release-architect-highlights/))
- CI/CD pipelines that create Connected Apps via the Metadata API will fail. [Official] ([architect blog](https://www.salesforce.com/blog/spring-26-release-architect-highlights/))
- **ECA creation steps:** Setup → Quick Find "External Client App Manager" → New External Client App. Enter a name and API name, enable OAuth, set the callback URL (HTTPS, exact match), pick scopes (e.g. `api`, `refresh_token`), save. Then set Policies (Permitted Users) and assign permission sets. [Community] ([dev.to ECA migration guide](https://dev.to/dipojjal/external-client-apps-in-salesforce-spring-26-a-practical-migration-guide-37o0); [Trailhead project](https://trailhead.salesforce.com/content/learn/projects/build-integrations-with-external-client-apps/create-and-configure-an-external-client-app))
- ECAs do **not** support the legacy Username-Password OAuth flow. [Community] ([dev.to](https://dev.to/dipojjal/external-client-apps-in-salesforce-spring-26-a-practical-migration-guide-37o0))
- You need a Salesforce org to host the app. A free Developer Edition org works. [Inferred]

### 1.2 What works immediately
- An ECA works right away for users of the org where it was created ("Local" distribution state). A local ECA **cannot be distributed** to other orgs. [Official/Trailhead] ([Trailhead: Package and distribute ECAs](https://trailhead.salesforce.com/content/learn/modules/external-client-app-basics/package-and-distribute-external-client-apps))
- ECAs are "closed by default": an app can't act in an org until it is installed there and granted permission. [Community] ([dev.to](https://dev.to/dipojjal/external-client-apps-in-salesforce-spring-26-a-practical-migration-guide-37o0))

### 1.3 Production (any customer org)
- **Distribution to other orgs goes through second-generation managed packages (2GP).** The OAuth consumer credentials are global settings that "must not be packaged" and must live in a persistent (non-scratch) org. [Official/Trailhead] ([Trailhead](https://trailhead.salesforce.com/content/learn/modules/external-client-app-basics/package-and-distribute-external-client-apps))
- **Uninstalled-app restriction (rolled out around Sept 2025, after social-engineering attacks against connected apps):** new OAuth connections from apps that are *not installed* in the customer org are blocked. The exception is users holding "Approve Uninstalled Connected Apps", or "Use Any API Client" when API Access Control is on. Existing connections continue. Device flow for uninstalled apps is blocked. [Community/secondary citing Salesforce] ([SalesforceBen](https://www.salesforceben.com/salesforce-hardens-connected-apps-security-amid-social-engineering-attacks/); [Cirrus Insight KB](https://www.cirrusinsight.com/knowledgebase/admins-avoiding-oauth-issues-with-salesforce-connected-apps); [Salesforce admin blog (403 during research)](https://admin.salesforce.com/blog/2025/get-ready-for-changes-to-connected-app-usage-restrictions))
- **Implication for a multi-tenant agent product:** the old pattern was one Connected App in your org that any customer could OAuth into. Now you either (a) keep an *existing* Connected App, (b) ask Support to enable creation, or (c) ship a packaged ECA that each customer admin installs. In every case, customer admins must install or allow the app. [Inferred]
- Developers report that cross-org OAuth with packaged ECAs can fail with `OAUTH_AUTHORIZATION_BLOCKED` ("Cross-org OAuth flows are not supported for this external client app"). The fixes are inconsistent and unconfirmed. [Community] ([Trailblazer thread](https://trailhead.salesforce.com/trailblazer-community/feed/0D5KX00000pNxl60AC))
- **AppExchange listing requires the Security Review**, which is needed for public listing or distribution as a partner. [Official] ([How the security review works](https://developer.salesforce.com/docs/atlas.en-us.packagingGuide.meta/packageGuide/security_review_how_it_works.htm))

### 1.4 Timelines and costs
- **Official:** intake verification takes 1–2 weeks. The full initial review completes about **4–6 weeks** after submission. The first test round is 3–4 weeks, and a resubmission is tested in 2–3 weeks. [Official] ([Security review stages](https://developer.salesforce.com/docs/atlas.en-us.packagingGuide.meta/packageGuide/security_review_stages.htm); [Act on results v262](https://developer.salesforce.com/docs/atlas.en-us.262.0.packagingGuide.meta/packagingGuide/security_review_act_on_results.htm))
- Salesforce's own guide notes that most solutions don't pass on the first try. [Official] (same pages). With one failure, the realistic total is about **8–12 weeks**. [Inferred]
- **Fees:** an older ISVforce guide lists a **$2,550** initial review fee plus a **$150/yr** listing fee ([v236](https://developer.salesforce.com/docs/atlas.en-us.236.0.packagingGuide.meta/packagingGuide/security_review_fees.htm)). A later version (v244) is reported to list **$999** ([v244](https://developer.salesforce.com/docs/atlas.en-us.244.0.packagingGuide.meta/packagingGuide/security_review_fees.htm), seen in a search snippet only). Free solutions are exempt, and false-positive evaluations are free. [Official, but **dated — verify the current fee in the Partner Console**]
- Hands-on effort: about 1 day to build the ECA and package. Security review prep (scanner runs with Code Analyzer/Checkmarx, a DAST scan of the external endpoints, false-positive documentation) takes 1–3 weeks. Waiting time dominates. [Inferred]

### 1.5 Gotchas and rejection reasons
- Spring '26 Connected App creation block. Existing scripts or Metadata API deploys break. [Official]
- Uninstalled-app block: customer users without the special permission get blocked at login. [Community]
- ECA consumer settings must live in a non-ephemeral org. Losing that org breaks every subscriber. [Official/Trailhead]
- Security review commonly fails on CRUD/FLS enforcement, SOQL injection, insecure endpoints, and missing scan reports for external web services. [Inferred from the official prep blog: [Prepare your app to pass review](https://developer.salesforce.com/blogs/2023/04/prepare-your-app-to-pass-the-appexchange-security-review)]

### 1.6 Agent vs human
- **Agent can:** generate the ECA metadata and 2GP package config, write the OAuth flow, run static scanners, and draft security review documentation.
- **Human must:** sign up for an org or Partner account, accept terms, file the Support case to re-enable Connected Apps, pay fees, submit the review, respond to reviewers, and get **each customer admin** to install the package or grant permissions.

**Confidence: Medium.** The Spring '26 change is official, but the multi-org ECA OAuth behavior and current fees are uncertain.

---

## 2. LinkedIn

### 2.1 Creation
- Create at [linkedin.com/developers/apps](https://www.linkedin.com/developers/apps). You must associate a **LinkedIn Page** (you can create one during setup). A Page **super admin** must verify the app via a URL within 30 days, and approval can't be undone. [Official] ([Associate an app with a Page](https://www.linkedin.com/help/lms/answer/a548360); [Send verification request](https://www.linkedin.com/help/learning/answer/a1665329))
- Redirect URLs must be absolute HTTPS URLs. Query parameters are ignored and `#` is not allowed. [Official] ([3-legged OAuth](https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow))

### 2.2 What works immediately (self-serve "Open Permissions")
- **Sign In with LinkedIn using OpenID Connect** (`openid`, `profile`, `email`) and **Share on LinkedIn** (`w_member_social`: post, comment and like as the member) can be added from the Products tab with **no special approval**. [Official] ([Getting Access](https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access), updated 2026-06-03)
- Access tokens last **60 days**. **Programmatic refresh tokens are only for a limited set of partners.** Everyone else re-runs the auth flow, which skips the consent screen if the member is still logged in. [Official] ([3-legged OAuth](https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow))
- Requesting a different scope set invalidates all previous tokens. [Official] (same)

### 2.3 Production / gated products
- "Most permissions and partner programs require explicit approval." Open permissions are the only ungated ones. [Official] ([Getting Access](https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access))
- **Community Management API (CMA)** covers org pages, comments, analytics and `w_member_social_feed`:
  - Only available to **registered legal organizations for commercial use cases**. Requires a verified business email (personal emails fail), legal name, address, website and privacy policy, plus Page verification of the app. [Official] ([CMA App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review))
  - **Development tier** is the default after approval: 500 calls/app/24h, 100 calls/member/24h, no BATCH_GET, no webhooks. You must finish building within 12 months. [Official] ([Increasing Access](https://learn.microsoft.com/en-us/linkedin/marketing/increasing-access), updated 2026-10-19)
  - **Standard tier** needs a separate application with a company/product overview, test credentials and a **high-res, downloadable, narrated screencast** of every use case, including the full OAuth flow and how commenter data is displayed. [Official] ([CMA App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review))
- **Advertising API**: apply via the Products tab. Development tier can edit up to 5 ad accounts. Standard tier is requested through a support ticket. Audience Insights and Media Planning are restricted, Company Intelligence is closed, Compliance is closed. [Official] ([Increasing Access](https://learn.microsoft.com/en-us/linkedin/marketing/increasing-access))
- **Sales Navigator (SNAP)** and **Talent** require separate partner applications. [Official] ([Getting Access](https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access))
- "LinkedIn reserves the right to… select partners at its discretion", even if you meet the requirements. Restricted APIs have "no fixed timeline". [Official] ([Increasing Access](https://learn.microsoft.com/en-us/linkedin/marketing/increasing-access))

### 2.4 Timelines and costs
- Open products: minutes. [Official]
- CMA Dev and Standard tiers: **no official SLA**. Community reports describe multiple rejections and slow verification. [Community] ([Make community thread](https://community.make.com/t/linkedin-oauth-errors-and-making-comments-how-have-you-overcome-them/85484)). Estimate: Dev tier in 1–4 weeks, Standard tier in 2–8 weeks after the integration is built. [Inferred, Low confidence]
- No fees. [Official, by omission]

### 2.5 Gotchas and rejection reasons
- **After a rejection you must create a new app.** You can't re-apply with the same app. [Official] ([CMA App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review))
- The app name or logo must not contain "Linked", "In" or LinkedIn/Microsoft marks. [Official] (same)
- Restricted use cases (scraping, data resale, and similar) are rejected. Check [restricted use cases](https://learn.microsoft.com/en-us/linkedin/marketing/restricted-use-cases). [Official]
- Marketing API versions sunset roughly a year after release (202601 sunsets on 2027-01-15). Agents must pin `LinkedIn-Version` headers. [Official] ([Increasing Access](https://learn.microsoft.com/en-us/linkedin/marketing/increasing-access))
- With no refresh tokens, agents lose access every 60 days unless the user re-auths. This matters for background agents. [Inferred]

### 2.6 Agent vs human
- **Agent:** configure redirect URLs, implement OIDC and posting, draft access-request form text, script the screencast.
- **Human:** own or create a LinkedIn Page, get Page super admin verification, verify the business email, prove the legal entity, record the screencast, and handle rejections.

**Confidence: Medium-High** (official docs current to Oct 2026; timelines Low).

---

## 3. X / Twitter

### 3.1 Creation
- Sign in at **console.x.com** (Developer Console) with an X account, accept the Developer Agreement, click **New App**, and enter a name and description. Keys are shown once. [Official] ([Developer portal/console](https://docs.x.com/fundamentals/developer-portal))
- Enable **OAuth 2.0** in the app's authentication settings and register exact callback URLs. Choose the app type: Web App or Automated App (confidential client, gets a secret) versus Native App or SPA (public client). [Official] ([OAuth 2.0 PKCE](https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code))
- **New apps support only OAuth 2.0. OAuth 1.0a retires on 2027-01-31.** [Official] (same page)

### 3.2 What works immediately
- The OAuth 2.0 Authorization Code + PKCE flow works immediately, with no per-user cap or app review mentioned in the docs. Auth codes expire in **30 s**, access tokens last **2 h**, and a refresh token is issued only with the `offline.access` scope. [Official] ([OAuth 2.0 PKCE](https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code))
- API calls need **purchased credits**. [Official] ([Pricing](https://docs.x.com/x-api/getting-started/pricing))

### 3.3 Production
- **Pay-per-use:** no subscriptions, no minimum. You buy credits in the Console and they are deducted per successful call. Example prices: post read $0.005/resource, user read $0.010, DM event $0.010, post create **$0.015**, post create with URL **$0.20**, owned reads $0.001. Results are deduplicated within a 24h UTC window. Plans are **capped at 3M post reads per month**, and above that you need Enterprise. [Official] ([Pricing](https://docs.x.com/x-api/getting-started/pricing))
- Incentives: $20 in credits after the first purchase, the first auto-recharge matched up to $50, and up to 20% back as xAI credits. [Official] (same)
- **History:** Basic ($200/mo) and Pro ($5,000/mo) were replaced by pay-per-use, which was in closed beta from about Oct 2025 and launched officially around **Feb 6, 2026**. Legacy free users reportedly got a one-time $10 voucher. [Community/press] ([TechCrunch Oct 2025](https://techcrunch.com/2025/10/21/x-is-testing-a-pay-per-use-pricing-model-for-its-api); [Gigazine Feb 2026](https://gigazine.net/gsc_news/en/20260209-x-api-pay-per-use); [Open Terms Archive](https://opentermsarchive.org/en/memos/x-replaces-its-dollar200-entry-level-api-plan-with-a-pay-per-use-model/))

### 3.4 Timelines and costs
- First connection takes 10–20 min plus a card purchase. There is no review step for production. [Official, inferred from the absence of review in the docs]
- Cost scales linearly. An agent that reads 100 posts and writes 5 per user per day costs about $0.575 per user per day before dedup, roughly $17/user/month. [Inferred]

### 3.5 Gotchas
- `offline.access` must be requested or the agent loses access after 2h. [Official]
- Posts containing URLs cost about 13× a plain post. [Official]
- Prices "subject to change". Check the Console. [Official]
- Automation rules and the developer policy still apply (spam or automated-reply restrictions). [Inferred]

### 3.6 Agent vs human
- **Agent:** create the PKCE flow, scope selection, and budget guards.
- **Human:** X account login, agreeing to terms, adding a payment card, buying credits, and the Enterprise sales process if you need more than 3M reads.

**Confidence: High** for pricing and auth (official, current). **Medium** for whether there is any hidden manual review of new developer accounts (not documented).

---

## 4. Spotify

### 4.1 Creation
- Developer Dashboard → Create app. As of **Feb 11, 2026**, new Development Mode Client IDs need the **owner to have Spotify Premium**. [Official] ([Feb 2026 blog](https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security); [Quota modes](https://developer.spotify.com/documentation/web-api/concepts/quota-modes))
- Client IDs per developer were cut to 1 (Feb 2026), then **raised to 25 on July 23, 2026**. All Development Mode Client IDs share one per-developer quota, and 429s carry `reason: QUOTA_EXCEEDED`. [Official] ([July 2026 blog](https://developer.spotify.com/blog/2026-07-23-web-api-quota-updates); [July 2026 changelog](https://developer.spotify.com/documentation/web-api/references/changes/july-2026))

### 4.2 Development mode
- **Up to 5 authenticated users**, each manually allowlisted (Dashboard → Settings → User Management). Non-allowlisted users can log in but get **403**. [Official] ([Quota modes](https://developer.spotify.com/documentation/web-api/concepts/quota-modes))
- Development Mode is scoped to "learning, experimentation, and non-commercial personal projects… not… a foundation for a business". New Client IDs get a **reduced endpoint set**. The endpoint restriction for *existing* integrations was postponed. The Premium, 5-user and Client ID rules applied to existing integrations from **March 9, 2026**. [Official] ([Feb 2026 blog](https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security))
- Only the owner needs Premium. Test users don't. [Community, staff reply] ([forum thread](https://community.spotify.com/t5/Spotify-for-Developers/February-2026-Spotify-for-Developers-update-thread/td-p/7330564))

### 4.3 Production (Extended Quota Mode)
- **Since May 15, 2025, only organizations are accepted.** Requirements: a legally registered business, an active launched service, **at least 250k MAU**, availability in key Spotify markets, commercial viability, and compliance with the terms. [Official] ([Quota modes](https://developer.spotify.com/documentation/web-api/concepts/quota-modes))
- Process: (1) Partner Application form from a company email, (2) after approval, Dashboard → Quota extension request with a 4-step questionnaire, (3) review and testing. **Review can take up to 6 weeks.** [Official] (same)

### 4.4 Timelines and costs
- Dev mode takes 15 min. Extended quota is realistically unattainable for startups. Community calls it a catch-22 (you can't reach 250k MAU while capped at 5 users). [Community] ([forum](https://community.spotify.com/t5/Spotify-for-Developers/Updating-the-Criteria-for-Web-API-Extended-Access/m-p/6967558/highlight/true))
- The only cost is the owner's Premium subscription. [Official]

### 4.5 Gotchas
- Some categories (e.g., games and trivia) are prohibited regardless of size. [Community] ([forum](https://community.spotify.com/t5/Spotify-for-Developers/Extended-Quota-Mode-Request-Independent-Developer-TrackLine/m-p/7384615))
- Using multiple Client IDs to dodge the 5-user cap has unclear compliance. No official answer was found. [Community] ([forum](https://community.spotify.com/t5/Spotify-for-Developers/Question-about-Development-Mode-user-limits-multiple-Client-IDs/td-p/7554284))
- Product guidance [Inferred]: present Spotify as a **"bring your own Client ID" / personal use** integration. Each end user registers their own dev app.

### 4.6 Agent vs human
- **Agent:** app config and the OAuth flow, and walking a user through BYO-Client-ID setup.
- **Human:** Premium subscription, allowlisting users by email, and (for orgs) the Partner Application with business proof and MAU evidence.

**Confidence: High.**

---

## 5. Intuit QuickBooks Online

### 5.1 Creation
- Sign up at developer.intuit.com, create a workspace and app, and select the Accounting scope. **Development keys** plus a free **sandbox company** are available immediately. [Official] ([Get client ID and secret](https://developer.intuit.com/app/developer/qbo/docs/get-started/get-client-id-and-client-secret), JS page, details via integrator guides)

### 5.2 What works immediately
- Dev keys work against **sandbox companies only**. Real QuickBooks companies need production keys. [Official via Intuit blog snippet: "client ID and secret will be accessible only after completing the Production Key questionnaire and its approval"] ([Intuit blog](https://blogs.intuit.com/?p=33093))

### 5.3 Production
- Keys & credentials → toggle to **Production**. Fill in App details: developer profile and email verification, **EULA and privacy policy URLs**, host domain, **launch URL**, **disconnect URL**, category, regulated industries, hosting locations. Then go to the **Compliance** tab and complete the **questionnaire**: app info, authorization and authentication, API usage, error handling, security, plus a lending section if applicable. [Community/integrator] ([Codat guide](https://docs.codat.io/integrations/accounting/quickbooksonline/qbo-app-assessment-questionnaire); [Apideck](https://developers.apideck.com/connectors/quickbooks/docs/application_owner+app_compliance))
- **Required for any app connected to a production company, even private, unlisted ones.** It is per app. [Official via blog] ([Intuit blog](https://blogs.intuit.com/?p=33093))
- Testing connect, disconnect and reconnect is mandatory, and Intuit rejects apps that haven't done it. [Community] ([Codat](https://docs.codat.io/integrations/accounting/quickbooksonline/qbo-app-assessment-questionnaire))
- **App Partner Program (launched July 28, 2025, US):** Core (write) calls are free and unlimited. **CorePlus (read) calls are metered.** Builder tier is $0 with **500k CorePlus/month, hard-blocked** above that. Silver is $300/mo (1M, then $3.50 per 1k), Gold about $1,700, Platinum about $4,500. Variable fees started **Nov 1, 2025**. Premium APIs (Projects, Custom Fields, Sales Tax, and others) need Silver or higher. [Official FAQ (JS page) + Community] ([Partner FAQ](https://developer.intuit.com/app/developer/qbo/docs/get-started/partner-faq); [Apideck pricing](https://www.apideck.com/blog/quickbooks-api-pricing-and-the-intuit-app-partner-program))
- App Store listing (optional) adds technical and security reviews. Apps on the App Store, and reportedly apps with more than 500 connections, face annual security reviews. [Community] ([Apideck security review](https://www.apideck.com/blog/quickbooks-security-review.md); [Publish requirements](https://developer.intuit.com/app/developer/qbo/docs/go-live/publish-app/platform-requirements))

### 5.4 Timelines and costs
- Official: "In most cases, our assessment process is fast." [Official] ([Intuit blog](https://blogs.intuit.com/?p=33093))
- Questionnaire hands-on time is about 30 min once the data is gathered. [Community] ([Knit](https://developers.getknit.dev/docs/quickbooks-questionnaire))
- Community reports range from same day to **about 3 months** with no response. The App Store technical review is about 3 days. [Community] ([Satva Solutions 2026](https://satvasolutions.com/blog/intuit-app-store-approval-timeline-developer-guide); [QB community](https://quickbooks.intuit.com/learn-support/en-us/other-questions/complete-these-tasks-in-any-order-to-unlock-your-production/00/1516390))

### 5.5 Gotchas
- Production redirect URIs must be real HTTPS URLs. Localhost is commonly reported as not allowed. [Inferred/Community, not verified]
- Read-heavy agents can hit the 500k Builder cap and get **blocked, not billed**. [Official via FAQ snippet]
- Disconnect URL and EULA pages must exist and be reachable. [Community]

### 5.6 Agent vs human
- **Agent:** build the sandbox integration, draft questionnaire answers, generate EULA and privacy templates, test the connect/disconnect cycle.
- **Human:** Intuit account, email verification, accepting the partner ToS and a payment method, legal sign-off on EULA and privacy, submitting the questionnaire, and responding to follow-ups.

**Confidence: Medium.** Official docs weren't directly fetchable, so this relies on official snippets plus integrators.

---

## 6. Xero

### 6.1 Creation
- developer.xero.com → My Apps → New app. Choose the integration type (web app with auth code flow, PKCE, or custom connection), set the redirect URI, and pick scopes. [Inferred from general Xero flow; docs JS-rendered]

### 6.2 What works immediately
- New apps start on **Starter**: free, **5 connections**, 1,000 calls per day per org. [Official] ([Pricing](https://developer.xero.com/pricing); [Pricing & policy FAQ](https://developer.xero.com/faq/pricing-and-policy-updates))

### 6.3 Production

| Tier (multi-org) | AUD / mo | Max connections | Egress | Requirement |
|---|---|---|---|---|
| Starter | Free | 5 | n/a | none |
| Core | $35 | 50 | 10 GB | card on file |
| Plus | $245 | 1,000 | 50 GB | **App Certification** |
| Advanced | $1,445 | 10,000 | 250 GB | Certification + **Security Assessment** (initial and annual) |
| Enterprise | POA | unlimited | POA | Cert + security assessment + **App Store listing required** |

Source: [Official] ([Pricing](https://developer.xero.com/pricing); [FAQ](https://developer.xero.com/faq/pricing-and-policy-updates)). Overage is $2.40 AUD/GB. Upgrades take effect the next calendar month. "Your connections are capped at the plan maximums until you meet that plan's requirements." [Official] (FAQ)
- Effective **March 2, 2026** for new apps (announced Dec 4, 2025). Revenue-share App Store billing (XASS) migrations ran through mid-2026. [Community/press] ([The Register](https://www.theregister.com/2025/12/04/xero_api_fees_change/); [Accounting Today](https://www.accountingtoday.com/news/xero-shifts-to-tiered-pricing-model-for-developers); [Truto](https://truto.one/blog/xero-api-pricing-changes-2026-costs-tiers-and-how-to-minimize-egress/))
- Journals, XPM and bulk connections need Advanced plus use-case approval. [Official] (FAQ)
- **The developer terms prohibit using data obtained via Xero APIs to train AI/ML models.** Third-party reading suggests per-request use in a user's own prompt is OK, but embeddings and RAG are ambiguous. [Official statement via Accounting Today; interpretation Community] ([Developer Platform Terms](https://developer.xero.com/xero-developer-platform-terms-conditions); [Accounting Today](https://www.accountingtoday.com/news/xero-shifts-to-tiered-pricing-model-for-developers); [accounts-os](https://accounts-os.com/blog/xero-api-ban-ai-accounting-future))

### 6.4 Timelines and costs
- 0–50 connections: same day, $0–$35/mo. [Official]
- Certification for Plus: no published timeline. Historically **several weeks**, with checkpoint reviews and a demo. [Inferred/Community, Low]

### 6.5 Gotchas
- The old "25 uncertified connections" limit is superseded by the tier caps (5/50/1,000…). [Official, by the current FAQ; Inferred replacement]
- Changing plans with different scopes may force reconnection. Downgrading out of a Journals plan disconnects orgs. [Official] (FAQ)
- Hitting the 68-day non-payment mark drops the app to Starter (5 connections). [Official] (FAQ)
- The AI-training ban is directly relevant to agent products. Make sure data isn't retained for model training or shared embeddings. [Inferred]

### 6.6 Agent vs human
- **Agent:** app setup, scopes, egress-efficient sync (webhooks, modified-since), and certification checklists.
- **Human:** payment card, plan selection, legal review of the terms (AI clause), certification demo calls, and the security assessment.

**Confidence: High** for tiers (official). **Medium-Low** for certification timelines.

---

## 7. Shopify

### 7.1 Creation
- Since **Jan 1, 2026**, merchants **can't create new legacy custom apps in the Shopify admin**. Existing ones keep working. New apps are created in the **Dev Dashboard** or via the Shopify CLI. Creating them needs the App developer role (or a Plus org role). [Official] ([Changelog](https://shopify.dev/changelog/posts/legacy-custom-apps-can-t-be-created-after-january-1-2026.md); [Custom apps](https://shopify.dev/docs/api/usage/versioning/custom-apps))
- You choose a **distribution method once, and it can't be changed**. [Official] ([Distribution](https://shopify.dev/docs/apps/launch/distribution))

### 7.2 What works immediately
- **Custom distribution:** installs on one store, on stores within one Plus organization, or on dev stores. **No approval.** It can't use Shopify Billing. Custom apps get Level 1 and Level 2 **protected customer data** automatically. [Official] ([Distribution](https://shopify.dev/docs/apps/launch/distribution); [Protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data))
- Dev stores: a public app can access PCD on dev stores after you complete the data protection form (steps 1–6), without review. Before that, protected fields return `null`. [Official] ([PCD](https://shopify.dev/docs/apps/launch/protected-customer-data))

### 7.3 Production (multi-merchant)
- **Public distribution** requires Shopify **App Store review** and a one-time registration fee. Apps can be full or "limited visibility" (unlisted), with the same requirements. [Official] ([Distribution](https://shopify.dev/docs/apps/launch/distribution); [Review process](https://shopify.dev/docs/apps/launch/app-store-review/review-process))
- Review states: Draft → Submitted → (Paused) → Reviewed → Published. [Official] ([Review process](https://shopify.dev/docs/apps/launch/app-store-review/review-process))
- **Protected customer data:** Level 1 (minimize data, transparency, consent, retention, encryption) and Level 2 for name, address, email and phone (encrypted backups, separated test and production data, DLP, access logs, incident response). Public apps need review for both. [Official] ([PCD](https://shopify.dev/docs/apps/launch/protected-customer-data))

### 7.4 Timelines and costs
- The confirmation email says up to 2 weeks. [Community] ([forum](https://community.shopify.dev/t/shopify-app-review-taking-more-than-2-weeks-is-this-normal/29646))
- 2026 reports: "assigning a reviewer" for 12+ days. 20–30 day waits. One OAuth app was **submitted in Jan 2026 and still in review in May 2026**. [Community] ([12 days](https://community.shopify.dev/t/app-review-stuck-on-we-re-assigning-a-reviewer-for-12-days/38312.md); [30 days](https://community.shopify.dev/t/app-review-pending-from-last-30-days/33767/2); [4+ months](https://community.shopify.dev/t/shopify-where-is-the-bridge-shpat-deprecated-jan-1-app-store-reviews-are-4-months-new-merchants-are-stranded/34558))
- Registration fee amount not verified (historically small, one-time). [Uncertain]

### 7.5 Gotchas
- The distribution choice is irreversible. Pick public if you'll ever need more than one non-Plus store. [Official]
- No official path to convert a legacy custom app into a Dev Dashboard app. [Community] ([migration thread](https://community.shopify.dev/t/custom-app-migration-guide/25865))
- Rejection and pause causes include unmet core requirements (OAuth must run immediately on install, embedded app checks, billing API use, GDPR webhooks). [Official, review page links "Common review problems"; specifics Inferred]
- Level 2 PCD is reviewed during app review, so complete the form before submitting. [Community] ([thread](https://community.shopify.dev/t/level-2-access-to-customer-data-versus-public-app-approval/32233))

### 7.6 Agent vs human
- **Agent:** scaffold with the Shopify CLI, implement OAuth and mandatory webhooks, fill in PCD justifications, draft the listing.
- **Human:** Partner account, merchant store-owner install, fee payment, App Store submission, screencast and demo, and responding to reviewers.

**Confidence: Medium-High.**

---

## 8. TikTok

### 8.1 Creation
- developers.tiktok.com → Manage apps → Create. Add products (Login Kit, Content Posting API, Display API, etc.) and scopes, plus website URL, ToS and privacy URLs, and a valid redirect URI for web Login Kit. The **sandbox** lets you test before review. [Official, indexed snippets] ([Create an app](https://developers.tiktok.com/docs/en/getting-started-create-an-app); [App review guidelines](https://developers.tiktok.com/docs/en/app-review-guidelines)). The TikTok docs returned 503 during research.

### 8.2 What works immediately
- Sandbox and test users. A never-approved app must demo through the sandbox. [Community] ([adaptlypost](https://adaptlypost.com/blog/why-does-my-app-need-approval-post-tiktok))
- **Unaudited Content Posting clients:** all posts are `SELF_ONLY` (private), with at most **5 users posting per 24h**, and those accounts must be private. A public-account attempt fails with `unaudited_client_can_only_post_to_private_accounts`. [Official] ([Content Sharing Guidelines](https://developers.tiktok.com/docs/en/content-sharing-guidelines); [Direct Post ref](https://developers.tiktok.com/doc/content-posting-api-reference-direct-post))

### 8.3 Production
- **Stage 1, app review:** grants scopes such as `video.publish`. The demo video must show the end-to-end flow for every selected product and scope (up to 5 videos, 50 MB each), and the domain shown must match the website URL. [Official] ([App review guidelines](https://developers.tiktok.com/docs/en/app-review-guidelines))
- **Stage 2, Content Posting API audit:** a separate form, required to post publicly. [Official] ([Content Sharing Guidelines](https://developers.tiktok.com/docs/en/content-sharing-guidelines))
- **Mandatory posting UX:** fetch `creator_info` and show the nickname. Privacy dropdown with **no default**. Comment, Duet and Stitch toggles unchecked by default. Commercial-content disclosure off by default. Music Usage Confirmation text. Preview plus explicit consent. **No watermarks or branding.** [Community summarizing Official] ([socialync, 2026-11-19](https://www.socialync.io/blog/tiktok-content-posting-api-guide-2026); [adaptlypost](https://adaptlypost.com/blog/why-does-my-app-need-approval-post-tiktok))
- `PULL_FROM_URL` requires domain verification separately. [Community] (same)

### 8.4 Timelines and costs
- App review: "several days to two weeks". [Community, quoting the TikTok FAQ] ([adaptlypost](https://adaptlypost.com/blog/why-does-my-app-need-approval-post-tiktok))
- Audit: no published SLA. Estimate 2–6 weeks including resubmissions. [Inferred, Low]
- Free. [Official, by omission]

### 8.5 Gotchas and rejection reasons
- Rejected intended uses: **internal tools for your own or your team's accounts**, cross-platform content copying, apps still in development. [Community summarizing guidelines] ([socialync](https://www.socialync.io/blog/tiktok-content-posting-api-guide-2026))
- Unused products or scopes left on the app delay review. [Official] ([App review guidelines](https://developers.tiktok.com/docs/en/app-review-guidelines))
- Private posts from before the audit do not become public automatically. [Community]
- Posting caps: about 15 posts per day per creator, shared across all clients. Init endpoint is limited to 6 req/min per token. [Community] ([socialync](https://www.socialync.io/blog/tiktok-content-posting-api-guide-2026))
- **AI-agent tension** [Inferred]: the required "preview plus explicit consent" UX means a fully autonomous agent can't post publicly without a human confirmation step.

### 8.6 Agent vs human
- **Agent:** implement Login Kit and the compliant posting UI, and handle the status endpoint and webhooks.
- **Human:** developer account, record demo videos, submit the review and audit, verify the domain, and **confirm each post** (UX requirement).

**Confidence: Medium-Low.** Official pages were unreachable, so this relies on indexed snippets and 2026 third-party guides.

---

## 9. Dropbox

### 9.1 Creation
- App Console → Create app. Choose **Scoped access** with **App folder** or **Full Dropbox** (request least privilege), then set redirect URIs and the permissions tab. [Official] ([Developer guide](https://docs.dropboxapi.com/dropbox-api/docs/developer-resources/developer-guide))

### 9.2 Development status
- Starts linked only to the owner. Add development users in Settings. You can link **up to 500 users** and the app otherwise behaves like production. [Official] ([Developer guide](https://docs.dropboxapi.com/dropbox-api/docs/developer-resources/developer-guide))

### 9.3 Production
- **Once 50 users link, you have 2 weeks to apply for and receive production approval.** Otherwise new links freeze, and unlinking doesn't help. [Official] (same)
- Settings → **Apply for production**: detailed API use description, an icon (Branding tab), compliance with the branding guidelines and terms. Requests aren't reviewed until you reach 50 users, unless you request early review with evidence. **The app name is locked after approval.** [Official] (same)

### 9.4 Timelines and costs
- Free. Hands-on is about 30 min. Review time isn't published. Forum reports suggest days to about 2 weeks. [Community, Low] ([Dropbox forum](https://dropboxforum.com/discussions/101000014/production-approval-for-a-very-small-amount-of-users/503543))

### 9.5 Rejection reasons
- Branding or terms violations, IP infringement, distributing copyrighted material, public file-sharing networks, and requesting broader permissions than needed (explain planned features). [Official] ([Developer guide](https://docs.dropboxapi.com/dropbox-api/docs/developer-resources/developer-guide))

### 9.6 Agent vs human
- **Agent:** configure scopes, implement offline refresh tokens, draft the production request.
- **Human:** account, icon and branding, submission, and choosing the final app name.

**Confidence: High.**

---

## 10. Stripe (short entry)

- **Two paths:**
  - **Connect OAuth** (`connect.stripe.com/oauth/authorize`): for platforms. Since June 2021, `read_write` platforms can't connect to accounts controlled by another platform. **For read-only access to another account's data, Stripe says to "build a Stripe App, which replaces Connect extensions".** New Connect platforms are steered to Accounts v2, but OAuth still requires v1. [Official] ([OAuth reference](https://docs.stripe.com/connect/oauth-reference); [Accounts v2](https://docs.stripe.com/connect/accounts-v2/api); [Aug 2026 changelog](https://docs.stripe.com/changelog/dahlia/2026-08-26/2026-08-17-blocks-unsupported-integration-patterns))
  - **Stripe Apps OAuth** (recommended for "act on a user's Stripe account"): `stripe apps create`, then in the manifest set `stripe_api_access_type: oauth`, `distribution_type: public` and `allowed_redirect_uris`, then `stripe apps upload`. [Official] ([Stripe Apps OAuth](https://docs.stripe.com/stripe-apps/api-authentication/oauth))
- **Immediately:** **external test** links let up to **25 testers** install before publication. Testers need Apps-admin rights. [Official] ([Test app](https://docs.stripe.com/stripe-apps/test-app))
- **Production:** submit to Marketplace review and get a decision **within 4 business days**. Requirements: an activated account, **one public app per account**, English only, not a restricted business, test credentials without 2FA, permission justifications, and **no localhost redirect URIs**. Public live OAuth links only work after publication. [Official] ([Publish app](https://docs.stripe.com/stripe-apps/publish-app))
- Tokens: Stripe Apps access tokens last **1 h**, refresh tokens **1 year (rolling)**, and the auth code expires in 5 min. [Official] ([Stripe Apps OAuth](https://docs.stripe.com/stripe-apps/api-authentication/oauth))
- Common review issues: wrong (External Test vs public) install link, localhost URIs, missing permission justifications, 2FA on test accounts, and unverified third-party OAuth (e.g., "Google hasn't verified this app"). [Official] ([Publish app](https://docs.stripe.com/stripe-apps/publish-app))
- **Agent vs human:** the agent can author the manifest, upload via CLI and write the listing. A human must activate the Stripe account (KYC), submit the review, and supply test accounts.

**Confidence: High.**

---

## Cross-provider takeaways for an AI-agent product [Inferred]
1. **Truly self-serve to production:** X (pay to play), Dropbox (light review), Stripe (4-day review), LinkedIn open products (OIDC and posting only).
2. **Volume-capped until you pay or certify:** Xero (5→50→1,000 connections), QBO (read metering), Dropbox (50-user trigger).
3. **Gated by business identity or size:** Spotify (250k MAU org), LinkedIn CMA/Marketing (legal entity plus discretion), Salesforce (security review and per-org install).
4. **Agent-relevant policy constraints:** Xero AI/ML-training ban. TikTok's mandatory human preview and consent before posting. LinkedIn's lack of refresh tokens (60-day re-auth). X's per-call costs.
5. **Human-only steps everywhere:** accepting legal terms, payment and KYC, business and email verification, page or org admin approvals, screencasts and demo videos, and reviewer correspondence. An agent can prepare all the artifacts but can't submit as a verified human or business.

---

## Sources

**Salesforce**
- https://www.salesforce.com/blog/spring-26-release-architect-highlights/
- https://developer.salesforce.com/docs/platform/pkg1-dev/guide/connected-apps.html
- https://trailhead.salesforce.com/trailblazer-community/feed/0D5KX00000mkYYK0A2
- https://trailhead.salesforce.com/content/learn/modules/external-client-app-basics/package-and-distribute-external-client-apps
- https://trailhead.salesforce.com/content/learn/projects/build-integrations-with-external-client-apps/create-and-configure-an-external-client-app
- https://trailhead.salesforce.com/trailblazer-community/feed/0D5KX00000pNxl60AC
- https://dev.to/dipojjal/external-client-apps-in-salesforce-spring-26-a-practical-migration-guide-37o0
- https://admin.salesforce.com/blog/2025/get-ready-for-changes-to-connected-app-usage-restrictions
- https://www.salesforceben.com/salesforce-hardens-connected-apps-security-amid-social-engineering-attacks/
- https://www.cirrusinsight.com/knowledgebase/admins-avoiding-oauth-issues-with-salesforce-connected-apps
- https://developer.salesforce.com/docs/atlas.en-us.packagingGuide.meta/packageGuide/security_review_how_it_works.htm
- https://developer.salesforce.com/docs/atlas.en-us.packagingGuide.meta/packageGuide/security_review_stages.htm
- https://developer.salesforce.com/docs/atlas.en-us.262.0.packagingGuide.meta/packagingGuide/security_review_act_on_results.htm
- https://developer.salesforce.com/docs/atlas.en-us.236.0.packagingGuide.meta/packagingGuide/security_review_fees.htm
- https://developer.salesforce.com/docs/atlas.en-us.244.0.packagingGuide.meta/packagingGuide/security_review_fees.htm
- https://developer.salesforce.com/blogs/2023/04/prepare-your-app-to-pass-the-appexchange-security-review

**LinkedIn**
- https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access
- https://learn.microsoft.com/en-us/linkedin/marketing/increasing-access
- https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review
- https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow
- https://www.linkedin.com/help/lms/answer/a548360
- https://www.linkedin.com/help/learning/answer/a1665329
- https://community.make.com/t/linkedin-oauth-errors-and-making-comments-how-have-you-overcome-them/85484

**X / Twitter**
- https://docs.x.com/x-api/getting-started/pricing
- https://docs.x.com/fundamentals/developer-portal
- https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code
- https://techcrunch.com/2025/10/21/x-is-testing-a-pay-per-use-pricing-model-for-its-api
- https://gigazine.net/gsc_news/en/20260209-x-api-pay-per-use
- https://opentermsarchive.org/en/memos/x-replaces-its-dollar200-entry-level-api-plan-with-a-pay-per-use-model/

**Spotify**
- https://developer.spotify.com/documentation/web-api/concepts/quota-modes
- https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security
- https://developer.spotify.com/blog/2026-07-23-web-api-quota-updates
- https://developer.spotify.com/documentation/web-api/references/changes/july-2026
- https://community.spotify.com/t5/Spotify-for-Developers/February-2026-Spotify-for-Developers-update-thread/td-p/7330564
- https://community.spotify.com/t5/Spotify-for-Developers/Updating-the-Criteria-for-Web-API-Extended-Access/m-p/6967558/highlight/true
- https://community.spotify.com/t5/Spotify-for-Developers/Extended-Quota-Mode-Request-Independent-Developer-TrackLine/m-p/7384615
- https://community.spotify.com/t5/Spotify-for-Developers/Question-about-Development-Mode-user-limits-multiple-Client-IDs/td-p/7554284

**Intuit QuickBooks**
- https://developer.intuit.com/app/developer/qbo/docs/get-started/get-client-id-and-client-secret
- https://developer.intuit.com/app/developer/qbo/docs/get-started/partner-faq
- https://developer.intuit.com/app/developer/qbo/docs/go-live/publish-app/platform-requirements
- https://blogs.intuit.com/?p=33093
- https://docs.codat.io/integrations/accounting/quickbooksonline/qbo-app-assessment-questionnaire
- https://developers.apideck.com/connectors/quickbooks/docs/application_owner+app_compliance
- https://www.apideck.com/blog/quickbooks-api-pricing-and-the-intuit-app-partner-program
- https://www.apideck.com/blog/quickbooks-security-review.md
- https://developers.getknit.dev/docs/quickbooks-questionnaire
- https://satvasolutions.com/blog/intuit-app-store-approval-timeline-developer-guide
- https://quickbooks.intuit.com/learn-support/en-us/other-questions/complete-these-tasks-in-any-order-to-unlock-your-production/00/1516390

**Xero**
- https://developer.xero.com/pricing
- https://developer.xero.com/faq/pricing-and-policy-updates
- https://developer.xero.com/xero-developer-platform-terms-conditions
- https://www.accountingtoday.com/news/xero-shifts-to-tiered-pricing-model-for-developers
- https://www.theregister.com/2025/12/04/xero_api_fees_change/
- https://truto.one/blog/xero-api-pricing-changes-2026-costs-tiers-and-how-to-minimize-egress/
- https://accounts-os.com/blog/xero-api-ban-ai-accounting-future

**Shopify**
- https://shopify.dev/changelog/posts/legacy-custom-apps-can-t-be-created-after-january-1-2026.md
- https://shopify.dev/docs/api/usage/versioning/custom-apps
- https://shopify.dev/docs/apps/launch/distribution
- https://shopify.dev/docs/apps/launch/app-store-review/review-process
- https://shopify.dev/docs/apps/launch/protected-customer-data
- https://community.shopify.dev/t/shopify-app-review-taking-more-than-2-weeks-is-this-normal/29646
- https://community.shopify.dev/t/app-review-stuck-on-we-re-assigning-a-reviewer-for-12-days/38312.md
- https://community.shopify.dev/t/app-review-pending-from-last-30-days/33767/2
- https://community.shopify.dev/t/shopify-where-is-the-bridge-shpat-deprecated-jan-1-app-store-reviews-are-4-months-new-merchants-are-stranded/34558
- https://community.shopify.dev/t/level-2-access-to-customer-data-versus-public-app-approval/32233
- https://community.shopify.dev/t/custom-app-migration-guide/25865

**TikTok**
- https://developers.tiktok.com/docs/en/getting-started-create-an-app
- https://developers.tiktok.com/docs/en/app-review-guidelines
- https://developers.tiktok.com/docs/en/content-sharing-guidelines
- https://developers.tiktok.com/doc/content-posting-api-reference-direct-post
- https://www.socialync.io/blog/tiktok-content-posting-api-guide-2026
- https://adaptlypost.com/blog/why-does-my-app-need-approval-post-tiktok

**Dropbox**
- https://docs.dropboxapi.com/dropbox-api/docs/developer-resources/developer-guide
- https://dropboxforum.com/discussions/101000014/production-approval-for-a-very-small-amount-of-users/503543

**Stripe**
- https://docs.stripe.com/stripe-apps/api-authentication/oauth
- https://docs.stripe.com/stripe-apps/publish-app
- https://docs.stripe.com/stripe-apps/test-app
- https://docs.stripe.com/connect/oauth-reference
- https://docs.stripe.com/connect/accounts-v2/api
- https://docs.stripe.com/changelog/dahlia/2026-08-26/2026-08-17-blocks-unsupported-integration-patterns
