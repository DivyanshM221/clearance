# OAuth App Creation & Production Approval: Google, Microsoft, Meta

Research date: 2026-12-05. Scope: what a developer of an AI agent that acts on users' accounts must do to (a) get a first working OAuth connection and (b) get approved for production at scale.

Evidence labels:
- **[Official]**: stated in the provider's own docs, help center, blog, or message center.
- **[Community]**: developer forums, blogs, vendor write-ups, or news reporting. Anecdotal; may be biased (several are vendors selling help with the process).
- **[Inferred]**: my synthesis or estimate from the above. Treat as a planning assumption, not a fact.

Source numbers like [G3] point to the Sources list at the end.

---

## Summary table

| Provider | Time to first connection | Time to production | Hands-on effort (excl. waiting) | Hardest blocker | Confidence |
|---|---|---|---|---|---|
| **Google** (Gmail, Drive, Calendar, Sheets) | 30-60 min in "Testing" mode with your own account as test user [Inferred] | **Non-sensitive only:** minutes to 2-3 business days (brand verification) [Official G6]. **Sensitive** (Calendar, Sheets, `gmail.send`): official 10 business days [Official G6]; community 4-12+ weeks [Community G16-G18]. **Restricted** (Gmail read/modify, full Drive): official ~6 weeks [Official G6]; community 2-3+ months including CASA [Community G13, G14] | Sensitive: ~1-2 days (domain, privacy policy, demo video, justifications). Restricted: add ~1-3 weeks for CASA scan, remediation and evidence [Inferred] | CASA security assessment for restricted scopes ($540-$5,400+/yr, annual) plus opaque, sometimes stalled Trust & Safety queue | High on requirements; Medium on timelines |
| **Microsoft** (Entra ID + Graph: Outlook, OneDrive, Teams) | 15-30 min (register app, add redirect URI, secret, delegated scopes) [Inferred] | No app review for delegated Graph. Publisher verification takes "minutes" once prerequisites exist [Official M1]. Partner Center (CPP) business verification: days to ~2 weeks typical; 40+ day stuck cases reported [Community M10-M12] | 2-6 hours (Partner Center enrollment, DNS domain, MFA, roles) [Inferred] | Customer-tenant consent policies: unverified multitenant apps are blocked from user consent, and since Jul-Aug 2025 file/site permissions need admin consent by default in many tenants | Medium-High |
| **Meta** (Facebook Login, Instagram API, WhatsApp Business) | 30-60 min in Development mode (role users only); WhatsApp test number in ~15-30 min [Inferred] | Business Verification (reported "up to 14 business days", often weeks) + App Review (Meta's estimate reportedly raised to "up to 20 business days" in late 2026) [Community MT9]. Realistic total 3-8 weeks, longer with rejections [Inferred] | 1-3 days (business documents, privacy policy, data-deletion URL, per-permission screencasts, test credentials) [Inferred] | Requires a registered legal business + Business Verification; screencast-driven rejections. **WhatsApp bans general-purpose AI assistants (effective 2026-01-15)** | Medium |

---

## 1. Google (Google Auth Platform / OAuth consent screen)

### 1.1 Where and how to create the app
- **Console:** Google Cloud Console > **Google Auth Platform** (moved out of "APIs & Services" in 2025) [Official G10]. Direct pages: Branding `https://console.developers.google.com/auth/branding`, Audience `.../auth/audience`, Data Access (scopes) `.../auth/scopes` [Official G4].
- **Steps** [Official G4]:
  1. Create or select a Cloud project; enable the APIs (Gmail, Drive, Calendar, Sheets).
  2. Branding > Get Started: **App name**, **User support email**.
  3. **Audience**: Internal, External, or Personal (see gotchas).
  4. **Contact information**: developer email for project notifications.
  5. Agree to the Google API Services User Data Policy > Create.
  6. **Test users** (External only): Audience > Add users.
  7. **Data Access**: Add or Remove Scopes; choose the narrowest scopes.
  8. **Clients**: create an OAuth client (Web application) with **Authorized redirect URIs**.
- **Branding fields** [Official G5]:
  - App name: must not imitate Google or others.
  - Support email: a Google Group you manage or your own account.
  - Logo: square, ideally 120x120 px, max 1 MB, JPG/PNG/BMP.
  - App home page, privacy policy and terms of service URLs: required for external production apps. The privacy policy must be on the same domain as the home page and linked from it.
  - **Authorized domains**: must be added before redirect URIs or policy URLs that use them.
  - Developer contact emails.
- The app name and logo show on the consent screen **only after brand verification**. Until then users see the domain [Official G5].
- Client secrets are **masked after creation** (from June 2025): download the secret when you create the client [Official G10].
- **Unused OAuth clients** (no token exchanges for 6 months) are auto-deleted, with 30 days to restore [Official G10, G11].

### 1.2 Dev/test mode limits
- **Testing** status (External): only listed test users, **up to 100**. A test user counts against the quota once added [Official G3].
- **Refresh tokens expire after 7 days** in Testing, unless the only scopes are name/email/profile [Official G2, G3].
- **Unverified app cap:** apps showing the unverified-app screen are limited to **100 new users over the project's lifetime**. The cap cannot be reset; when it is exhausted, sign-in can be disabled [Official G3, G6].
- Other refresh token rules (all modes) [Official G2]:
  - 100 refresh tokens per Google Account per client ID; the oldest is silently invalidated.
  - Tokens are revoked after 6 months unused.
  - A password change revokes tokens that hold Gmail scopes.
  - Users can grant time-based access.

### 1.3 Scope tiers (as classified in Google's per-API docs)
| API | Non-sensitive | Sensitive | Restricted |
|---|---|---|---|
| Gmail [Official G7] | `gmail.labels`, add-on action scopes | `gmail.send`, add-on message metadata/readonly | `https://mail.google.com/`, `gmail.readonly`, `gmail.compose`, `gmail.insert`, `gmail.modify`, `gmail.metadata`, `gmail.settings.basic`, `gmail.settings.sharing` |
| Drive [Official G8] | `drive.file`, `drive.appdata`, `drive.install` | `drive.apps.readonly` | `drive`, `drive.readonly`, `drive.metadata(.readonly)`, `drive.activity(.readonly)`, `drive.meet.readonly`, `drive.scripts` |
| Sheets [Official G9] | `drive.file` (recommended) | `spreadsheets`, `spreadsheets.readonly` | `drive`, `drive.readonly` |
| Calendar | `calendar.app.created` likely [Inferred, unverified] | `calendar`, `calendar.events`, `calendar.readonly` and other event-data scopes [Inferred: the Calendar scope page has no classification column; Google's sensitive-scope docs use Calendar as the example] | None known |

- **Agent implication [Inferred]:** an email-reading or triage agent needs restricted Gmail scopes, which means CASA. A "send-only" agent (`gmail.send`) is sensitive only. For Drive/Sheets, design around `drive.file` (per-file, picker-based) to stay non-sensitive.

### 1.4 Production / review requirements
- **Brand verification** (all external production apps that want name and logo shown) [Official G5, G12]:
  - Home page on a verified domain.
  - Privacy policy on the same domain.
  - Domain ownership verified in **Google Search Console** by a project Owner/Editor.
  - Correct Google branding.
  - Click **Verify Branding**: the automated check takes minutes; a manual review takes 2-3 business days.
  - Passing results are valid for **7 days**: publish branding within that window.
- **Sensitive scopes** (data access verification in the **Verification Center**) [Official G12]:
  - Per-scope justification explaining why a narrower scope would not work.
  - Up to 3 documentation links.
  - **Unlisted YouTube demo video** showing:
    - the full OAuth flow in English;
    - the app name on the consent screen;
    - the **OAuth client ID in the browser address bar**;
    - each scope's feature in use;
    - explicit user consent if data is used for AI model training [Official G12, G5b].
  - Privacy policy must meet the **Limited Use** requirements [Official G13a].
- **Restricted scopes**: all of the above plus an annual **CASA** security assessment (App Defense Alliance, based on OWASP ASVS) if restricted data is stored or transmitted on third-party (non-Google) servers [Official G13, G15].
  - Google assigns the assurance level (AL1 or AL2) by risk and user count [Official G15].
  - Google charges no fee; the developer pays the assessor directly [Official G6].
  - The assessment must be repeated every 12 months as a complete test, even with no changes. Critical and high findings must be fixed to get the Letter of Validation/Assessment [Official G6, G13].
  - A CASA submission must be completed within 30 days of initiation [Official G20].
  - Assessors named as authorized (Nov 2026): **TAC Security, Bishop Fox, DEKRA, NetSentries** [Community G19; check the live ADA list].
  - **Cost** [Community]:
    - TAC list prices of ~$675-$855 (AL1/"Tier 2") and $5,400 (AL2/"Tier 3"); $4,500 enterprise plan [G19].
    - An Oct 2025 indie developer was quoted "$540~" by Google's email [G14].
    - Range reported elsewhere: $540-$2,000 for Tier 2 [G14].
    - Plan for **$540-$5,400+/year** [Inferred].
  - Terminology changed: "Tiers 1-3" became Assurance Levels AL0/AL1/AL2; the CASA v2 requirements are v2.1.1 (June 2026) [Community G19]. Claims that the free self-scan path has been deprecated are **unconfirmed** [Community G21].
- **AI-specific policy:**
  - The Workspace API User Data Policy prohibits using user data "to create, train, or improve a machine learning or artificial intelligence model" beyond that specific user's personalized model [Official G13b].
  - Restricted-scope data cannot be read by humans, used for ads, or transferred, except as allowed [Official G12].

### 1.5 Timelines
| Stage | Official | Community-reported |
|---|---|---|
| Brand verification | Automated: minutes; manual: "2-3 business days" [G6, G13] | Forum reports of branding stuck on privacy-policy review [G18] |
| Sensitive scopes | "10 Business days" (FAQ) [G6]; "up to 10 days" [G12]; Verification Center reportedly says first email in 3-5 days and decision in 4-6 weeks [Community G17] | 5-12+ weeks with no Trust & Safety contact. Examples: Spreadsheets-only app submitted 2026-04-26, still pending 8+ weeks later; ~12-week case (Aug 2026) [G16, G17] |
| Restricted scopes (incl. CASA) | "6 weeks" (FAQ) [G6]; "several weeks" [G13] | 2-3 months total [G14]; CASA instruction email ~1 week after "pending" status [G17]; TAC turnaround 1-3 weeks (AL1) or 2-4 weeks (AL2) once evidence is complete [G19] |

- **Hands-on vs waiting [Inferred]:**
  - Hands-on, sensitive scopes: ~4-8 h for the domain and Search Console, ~2-4 h for the privacy policy, ~2-4 h to script and record the video, ~1-2 h for justifications.
  - Hands-on, restricted scopes: add ~1-3 weeks for the DAST/SAST scan, remediation and questionnaire.
  - Waiting dominates: 70-90% of elapsed time.

### 1.6 Common rejection reasons and recovery
Common rejection reasons [Official G12, G13]:
- Data access requested before branding was published.
- Scopes broader than needed: Google may push you to a narrower scope.
- Home page not public, or only a login page.
- Privacy policy on a different domain or not linked.
- Missing Limited Use disclosure.
- Video missing the client ID, the consent screen, or a scope's use.
- Unanswered follow-up emails.
- Branding edits made during review (you must cancel verification to edit).

Recovery:
- Fix the issue and resubmit from the Data Access page. "All required materials need to be resubmitted." There is no separate appeal process [Official G6].
- If rejected, unapproved sensitive/restricted scopes stop working for users [Official G6].

Who to contact:
- Reply to the last email from the verification (Trust & Safety) team [Official G6].
- When no email arrives, developers escalate by posting in the Google Developer forums (discuss.google.dev) with the project ID [Community G16].

### 1.7 Gotchas
- **100-user lifetime cap** for unverified apps, plus a **7-day refresh token** in Testing. An agent tested in Testing mode will lose connections weekly [Official G2, G3].
- **Internal** user type (Workspace organization only) skips verification, but only for users in your own organization [Official G3, G22].
- Exemptions are listed in [G22]:
  - Personal mode.
  - Fewer than ~100 users who click through the warning.
  - Dev/test/staging.
  - Service-owned data only.
  - Internal use.
  - Apps that a Workspace admin marks as trusted or installs from the Marketplace.
- Domain-wide installation does **not** exempt sensitive/restricted scopes [Official G12, G13].
- **"Personal" audience**: authorization is limited to the account that created the app. The choice is irreversible, and the app skips verification and the cap [Official G3]. Exact launch date unknown, likely 2025-2026 [Inferred].
- Use **separate projects for test and production**. Delete non-production OAuth clients before you submit [Official G13].
- Adding a new sensitive/restricted scope later re-triggers verification, and meanwhile the unverified screen and 100-user cap apply to it [Official G6].
- **2025 changes:**
  - Google Auth Platform UI.
  - Masked client secrets.
  - Auto-deletion of unused clients (announced 2025-04-28, effective June 2025) [Official G10].
- Some indie developers switch Gmail to IMAP with app passwords to avoid CASA [Community G14]. This is a product decision with UX and security tradeoffs.

### 1.8 Agent vs human
- **AI agent can:**
  - Draft the privacy policy with the Limited Use clause.
  - Draft the home page copy.
  - Write per-scope justifications.
  - Audit scopes and suggest narrower alternatives (e.g., `drive.file`).
  - Write the demo video script and shot list.
  - Fill the Branding, Audience, Data Access and Clients forms via the browser.
  - Prepare CASA questionnaire answers and run the scans locally.
  - Monitor email and the Verification Center for follow-ups.
- **Human must:**
  - Own the Google account and accept the ToS.
  - Buy the domain and add the Search Console **DNS TXT** record (an agent could do this only if given registrar access).
  - **Record and upload the video**: it must show the real consent screen with a real account.
  - Pay the CASA assessor.
  - Sign attestations.
  - Respond as the accountable party to Trust & Safety.

---

## 2. Microsoft (Entra ID app registration + Microsoft Graph)

### 2.1 Where and how to create the app
- **Console:** Microsoft Entra admin center `https://entra.microsoft.com` > Entra ID > **App registrations** > New registration. Requires at least the Application Developer role [Official M2].
- **Fields** [Official M2]:
  - **Name**: user-visible, changeable.
  - **Supported account types**:
    - Single tenant only.
    - Multiple Entra ID tenants.
    - Any Entra ID tenant + personal Microsoft accounts.
    - Personal accounts only.
  - Microsoft recommends single tenant "for most applications". A SaaS agent needs multitenant, plus personal accounts if it supports Outlook.com.
  - **Redirect URI**: by platform (Web/SPA/public client).
  - Then: Certificates & secrets (client secret or certificate), **API permissions** (Microsoft Graph delegated scopes plus `offline_access`).
- **Branding & properties blade:**
  - Logo: enterprise-app logo rules are 215x215 PNG, ≤100 KB [Official M9]. The same limits are assumed for app registration [Inferred].
  - Home page URL, terms of service URL, privacy statement URL [Inferred from portal; not re-fetched].
  - **Publisher domain** (must not be `*.onmicrosoft.com` for verification) [Official M1, M8].
- New app registrations are hidden from users' My Apps by default [Official M2].

### 2.2 Dev/test limits
- There is no "testing mode". Any registered app can be used right away by users who can consent [Official M3, M5].
- **Unverified publisher:** since November 2020, with risk-based step-up consent (on by default), users **cannot consent** to multitenant apps that:
  - were registered after 2020-11-08;
  - are not publisher verified;
  - request more than basic sign-in/profile;
  - are used from another tenant.

  An admin must consent instead, and the consent screen shows an unverified-publisher warning [Official M1, M4]. A developer GitHub issue from 2026-10-21 reports the same behavior today [Community M13].
- Personal Microsoft accounts (Outlook.com/Hotmail) are not affected by tenant consent policies [Community M13].
- Refresh tokens last **90 days** (24 h for SPA redirect URIs) and are replaced on each use [Official M6].

### 2.3 Scope tiers
- **Delegated** permissions act as the user [Official M3]:
  - Users can consent for their own data unless the permission is admin-only or tenant policy blocks it.
  - Examples: `Mail.Read`, `Mail.Send`, `Calendars.ReadWrite`, `Files.ReadWrite`, `Chat.Read`/`Chat.ReadWrite` are generally user-consentable (Calendars.ReadWrite and Chat.* delegated = "admin consent required: No") [Official M7]. Mail/Files values not re-fetched [Inferred].
- **Application** permissions (app-only, no user) [Official M3]:
  - Always need **admin consent**.
  - Access all data in the tenant (e.g., `Files.Read.All` reads every file).
- **Teams:** `ChannelMessage.Read.All` requires admin consent for both delegated and application [Official M7]. Teams "protected APIs" (e.g., app-only reading of all messages or export) need a separate request form, and some are **metered/billed** [Official M14, M15].
- **2025 change** (MC1097272, rolled out mid-July to August 2025):
  - In tenants on default consent settings, users can no longer consent to third-party apps accessing **files and sites**. Reported affected permissions: `Files.Read.All`, `Files.ReadWrite.All`, `Sites.Read.All`, `Sites.ReadWrite.All` [Official M5; Community M5b].
  - Users must request admin consent.
  - **Agent implication [Inferred]:** a OneDrive agent should request `Files.Read`/`Files.ReadWrite` (own files) rather than `.All`, or plan for an admin-consent flow.

### 2.4 Production requirements
- **No mandatory app review** for Graph delegated access [Inferred from M1-M4; no Microsoft review program for ordinary Graph apps].
- **Publisher verification** (strongly recommended for multitenant) [Official M1, M8]:
  - Needs a **Microsoft AI Cloud Partner Program (CPP, formerly MPN) Partner One ID**. It must be the partner global account (PGA), not a location ID, and verified in **Partner Center**.
  - The app must be registered with a work/school (Entra) account, not a personal MSA.
  - The tenant must be associated with the PGA.
  - Publisher domain set. The domain of the CPP verification email must match the publisher domain or a DNS-verified custom domain.
  - The initiating user needs Application Admin or Cloud App Admin in Entra, plus CPP Partner Admin or Account Admin in Partner Center, and must sign in with MFA.
  - To verify: Branding & properties > "Add Partner ID to verify publisher" > Verify and save.
  - No charge or license [Official M1].
  - Not available in national clouds or B2C tenants [Official M1].
- **Optional:** Microsoft 365 Publisher Attestation / App Certification (for enterprise trust or the Teams store), Teams store submission [Official M1].
- **Agent implication [Inferred]:** Microsoft enforces production readiness through customer-tenant admins (consent policies, admin consent workflow), not through Microsoft review. Provide an "admin consent" link (`/adminconsent` endpoint) and an admin-facing permissions explainer.

### 2.5 Timelines
- App registration and first token: minutes [Inferred].
- Publisher verification, once prerequisites are met: "can be verified in minutes" [Official M1].
- Partner Center business verification [Community M10-M12]:
  - Typical "3-5 business days" or "a few days up to a couple of weeks".
  - Stuck cases of 12+ and 40 days.
  - Identity verification via verified credential must finish within 60 days [Official M10b].
- Hands-on: 2-6 h for CPP enrollment, adding and verifying a custom domain via DNS TXT, roles and MFA [Inferred].

### 2.6 Rejections / recovery / contacts
- Partner Center verification failures [Community M11, M12]:
  - Typically caused by a name or address mismatch with registration documents, or employment-verification email domain issues.
  - Fix: update the legal info, appeal via Partner Center verification, or open a support ticket and ask for escalation to the business verification team.
- Publisher verification errors (domain mismatch, wrong roles, location ID instead of PGA) are documented on the troubleshoot page [Official M8].
- Runtime "Need admin approval" errors come from customer-tenant policy. Fix by having a tenant admin grant consent or enable the admin consent workflow [Official M4, M5].

### 2.7 Gotchas
- An app registered with a personal Microsoft account can never be publisher verified. **Register in an Entra tenant from day one** [Official M1].
- The app object cannot be moved between tenants [Official M2].
- Multitenant vs single-tenant: single-tenant apps only work for your own tenant. Choose "Multiple Entra ID tenants (+ personal)" for a SaaS agent [Official M2].
- Customer tenants with "Allow user consent for apps from verified publishers" (`microsoft-user-default-low`) block any unverified app [Official M4].
- Microsoft-managed consent policies update automatically, so the consent rules can change under you, as the July 2025 files/sites change showed [Official M5].
- Client secrets expire (max lifetime in the portal is assumed to be 24 months [Inferred, not re-verified]). Plan rotation.

### 2.8 Agent vs human
- **AI agent can:**
  - Create the app registration via the portal or the Graph API.
  - Set redirect URIs and permissions.
  - Generate least-privilege permission sets.
  - Write the privacy statement and terms.
  - Write the admin-consent explainer page.
  - Fill Partner Center forms.
- **Human must:**
  - Create and own the Entra tenant and Partner Center account.
  - Pass MFA.
  - Complete **Partner Center legal/business and identity verification** (documents, verified credential).
  - Add the DNS TXT record for the custom domain.
  - Hold the admin roles.
  - Accept the terms.

---

## 3. Meta (Facebook Login, Instagram API, WhatsApp Business Platform)

### 3.1 Where and how to create the app
- **Console:** `https://developers.facebook.com/apps/creation/` (register as a Meta developer first) [Official MT1].
- **Steps** [Official MT1]:
  1. App name + contact email.
  2. **Use cases**: e.g., Facebook Login, Manage messaging & content on Instagram, WhatsApp. Incompatible ones are greyed out; "Other" covers legacy app types.
  3. **Business portfolio**: verified, unverified, or "not yet".
  4. Review requirements.
  5. Go to the dashboard.
- **Settings > Basic** [Official MT6, MT7]:
  - App icon **1024x1024** (no Meta trademarks).
  - **Privacy policy URL**: public, crawlable, your own policy.
  - **Data deletion** instructions URL or callback URL (HTTPS, returns JSON with a status URL and confirmation code).
  - Category, business email, App Purpose ("yourself/own business" vs "Clients").
  - Redirect URIs live in the Facebook Login settings for the use case [Inferred].
- **Instagram:** use the "Instagram API with Instagram Login" (permissions `instagram_business_*`) or Instagram via Facebook Login, not both [Official MT10]. It works **only with Instagram professional (Business/Creator) accounts**. The consumer Basic Display API was shut down **2024-12-04** (announced 2024-09-04) [Official MT11].
- **WhatsApp:**
  - Add the WhatsApp use case.
  - Get Started creates a WhatsApp Business Account and a **test phone number** that can message **up to 5 recipient numbers** for free [Official MT12].
  - Production needs a real phone number, display name and payment method [Inferred; standard onboarding].

### 3.2 Dev mode limits
- New apps start in **Development mode**: only users with an app role (admin, developer, tester) can grant permissions. The app is hidden from the public [Official MT3].
- **Standard Access** is granted automatically but works only for role users [Official MT2].
- Switch to **Live** only after App Review [Official MT3].
- WhatsApp [Official MT12, MT13]:
  - Test number reaches only 5 allow-listed recipients (error 131030 otherwise).
  - New portfolios start at **250 unique recipients per 24 h**, scaling to 2K, 10K, 100K, unlimited.
  - Limits are per business portfolio since 2025-10-07.

### 3.3 Access tiers
- **Standard vs Advanced Access** [Official MT2]:
  - Standard: role users only, automatic.
  - Advanced: any user. Requires **App Review per permission** + **Business Verification** + the annual **Data Use Checkup**.
- Consumer-type apps: `email` and `public_profile` are available, but must be Live for non-role users [Official MT2].
- Instagram: Standard is enough for professional accounts you own or manage. **Advanced** is needed for accounts you don't own, so any multi-customer agent needs it [Official MT10]. You must make at least one successful API call per permission before requesting Advanced [Official MT10].

### 3.4 Production requirements
- **Business Verification** (since 2023-02-01, for Advanced Access) [Official MT4]:
  - Connect the app to a business portfolio.
  - A Business **Admin** verifies the business in Business Manager / Security Center with legal documents. The business name must match the documents exactly [Community MT14].
- **App Review** [Official MT5, MT7]:
  - Add permissions under Use Cases.
  - Per-permission usage description.
  - **Screencast per permission/feature**: 1080p+, English UI or captions, show the user granting the permission and using the feature, no audio. A missing screencast means that permission is not approved.
  - Reviewer test instructions and credentials (fake logins lead to rejection).
  - Data handling questions.
  - At least one API call per Advanced permission within 30 days before submitting.
- **Submission limits** [Official MT5]: 3 in progress at once; 15 per 30 days (developer) or 30 (business portfolio).
- **Ongoing:** annual **Data Use Checkup**. The privacy policy is reviewed again [Official MT2, MT8].
- **Tech Provider:** reportedly, the separate "Tech Provider Access Verification" was retired 2026-10-09 [Community MT9]. **Unconfirmed** with Meta docs.
- **WhatsApp AI policy (critical for AI agents):**
  - The WhatsApp Business Solution Terms bar "AI providers" (LLM / general-purpose assistant developers) from distributing general-purpose AI assistants.
  - Applied to new users from 2025-10-15 and to all users from **2026-01-15** [Community MT15, MT16; news reporting of Meta's terms].
  - Business-specific bots (support, orders) remain allowed.
  - Meta retains discretion over what counts as "general-purpose" [Community MT16].

### 3.5 Timelines
| Stage | Official / reported-official | Community |
|---|---|---|
| App creation + dev-mode test | Minutes [Inferred] | - |
| Business Verification | "Up to 14 business days" (Meta's stated window, per vendor) [Community MT9] | "Several days" [MT14]; weeks; 32 business days (Oct 2026 forum report) [MT9] |
| App Review | Older guide: ~1 week; dashboard estimate reportedly raised from 10 to **"up to 20 business days"** (observed 2026-11-04) [Community MT9, MT17] | 8-10 days per round before the change; claims of 1-3 days in 2025 rising to 18-20 days [MT9, MT17] |
| Total to Advanced Access | - | 3-8 weeks typical, plus 1-3 weeks per rejection round [Inferred] |

Hands-on effort: 1-3 days, mostly screencasts and test accounts [Inferred].

### 3.6 Rejection reasons and recovery
Common rejection reasons [Official MT7; Community MT9, MT17]:
- App inaccessible to reviewers.
- Missing or incomplete screencast (skipped login or consent, feature not shown end to end).
- App still in development.
- Unneeded permissions requested.
- Facebook Login broken.
- Fake test account.
- Use-case text not tied to a feature.

Recovery:
- Fix only the rejected item and resubmit. Each resubmission re-enters the queue [Community MT9].
- Don't rewrite accepted text if only the video failed [Community MT9].

Contacts:
- Rejection notes are often templated [Community MT9].
- Use the App Dashboard review feedback, Meta Developer Support / community, and for Business Verification, Business Suite > Security Center > contact [Community MT14].

### 3.7 Gotchas
- **A legal business entity is effectively required** for multi-user production (Business Verification). Individuals stay at Standard Access [Official MT2, MT4].
- Instagram consumer (personal-account) access is gone since 2024-12-04. Only professional accounts work [Official MT11].
- Facebook Login and Instagram Login cannot be mixed in one app [Official MT10].
- Switching Advanced back to Standard deactivates the permission for non-role users [Official MT2].
- WhatsApp limits:
  - Messaging limits and the 24-hour customer-service window.
  - Template approval.
  - Per-portfolio limits (Oct 2025).
  - The AI-provider ban (Jan 2026) [Official MT13; Community MT15].
- An agent product framed as a general assistant is at risk on WhatsApp [Inferred].

### 3.8 Agent vs human
- **AI agent can:**
  - Create the app and configure use cases via the browser.
  - Write the privacy policy and data-deletion page or callback endpoint.
  - Write per-permission use-case descriptions.
  - Write screencast scripts and reviewer test instructions.
  - Make the required API calls via Graph API Explorer.
  - Track submission limits and status.
- **Human must:**
  - Hold the Meta developer account (2FA).
  - Own the business portfolio as Admin.
  - **Upload business legal documents** for Business Verification.
  - Own the WhatsApp phone number (receive the OTP), the display name, and the **payment method**.
  - **Record screencasts** with real accounts.
  - Hold Instagram professional test accounts.
  - Sign the Data Use Checkup certifications.

---

## 4. Cross-provider notes for the product [Inferred]
- **Fastest path to "first connection":** Microsoft, then Meta (dev mode), then Google (Testing). All are under an hour.
- **Longest path to production:** Google restricted scopes (Gmail read, full Drive). Meta is second because of the business entity requirement plus slow review in late 2026.
- **Prerequisites a guide should front-load:**
  1. Owned domain with DNS access.
  2. Public home page + privacy policy + terms on that domain.
  3. Legal business entity and documents (Meta; Microsoft Partner Center).
  4. A test account per provider.
  5. Screen-recording setup.
- **Scope-minimization defaults:**
  - Google: `drive.file`, `gmail.send`.
  - Microsoft: `Files.ReadWrite` instead of `Files.ReadWrite.All`.
  - Meta: only the permissions demonstrated in the screencast.

### Uncertain / unverified items
- Google:
  - Calendar scope classifications (no official table found).
  - Launch date of the "Personal" audience.
  - Whether the CASA free self-scan path is deprecated.
  - Current TAC pricing (vendor and blog figures only).
- Microsoft:
  - Exact admin-consent flags for Mail.*/Files.* (page truncated).
  - Logo and secret-lifetime limits on the app registration blade.
- Meta:
  - "Up to 14 business days" Business Verification.
  - "Up to 20 business days" App Review.
  - Tech Provider verification retirement (all from vendor blogs).
  - Exact WhatsApp terms text (news reporting, not the terms page itself).

---

## Sources

**Google**
- [G2] https://developers.google.com/identity/protocols/oauth2 (refresh token expiry, 7-day Testing, 100-token limit)
- [G3] https://support.google.com/cloud/answer/15549945 (Audience: Internal/External/Personal, 100 test users, 100-user lifetime cap)
- [G4] https://developers.google.com/workspace/guides/configure-oauth-consent (setup steps, console URLs)
- [G5] https://support.google.com/cloud/answer/15549049 (Branding fields, logo, authorized domains)
- [G5b] https://support.google.com/cloud/answer/13464321 (verification requirements, demo video incl. AI-training consent)
- [G6] https://support.google.com/cloud/answer/13463817 (FAQ: 2-3 business days / 10 business days / 6 weeks; recertification; CASA fees; resubmission)
- [G7] https://developers.google.com/workspace/gmail/api/auth/scopes
- [G8] https://developers.google.com/workspace/drive/api/guides/api-specific-auth
- [G9] https://developers.google.com/workspace/sheets/api/scopes
- [G10] https://developers.googleblog.com/usability-and-safety-updates-to-google-auth-platform/ (2025-04-28)
- [G11] https://support.google.com/cloud/answer/15549257 (manage OAuth clients)
- [G12] https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification
- [G13] https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification
- [G13a] https://developers.google.com/terms/api-services-user-data-policy (Limited Use; updated 2024-02-15)
- [G13b] https://developers.google.com/workspace/workspace-api-user-data-developer-policy (AI/ML training restriction)
- [G14] https://note.com/fair_badger8042/n/n87d94041ea6e?hl=en (indie dev, Oct 2025, $540 CASA quote, switched to IMAP) [Community]
- [G15] https://support.google.com/cloud/answer/13465431 (Security Assessment / CASA, AL1/AL2)
- [G16] https://discuss.google.dev/t/oauth-data-access-verification-stuck-under-review-for-8-weeks-sensitive-scope-only-spreadsheets-no-trust-safety-contact/375352 [Community]
- [G17] https://security.googlecloudcommunity.com/cloud-security-foundation-7/oauth-data-access-verification-under-review-since-4-oct-no-trust-safety-contact-no-reply-path-sensitive-scope-script-external-request-8375 and https://discuss.google.dev/t/oauth-verification-stuck-for-12-weeks/391690 and https://discuss.google.dev/t/casa-assessment-required-but-instruction-email-not-received/266520.md [Community]
- [G18] https://discuss.google.dev/t/oauth-sensitive-scope-verification-stuck-on-privacy-policy-review-for-5-weeks-no-trust-safety-email-received/374799 [Community]
- [G19] https://deepstrike.io/blog/google-casa-security-assessment-2025 (assessors, AL levels, TAC prices as of Nov 2026) [Community/vendor]
- [G20] https://appdefensealliance.dev/casa/tier-2/complete-submit (30-day window)
- [G21] https://singhamandeep.com/?p=1372 (self-scan deprecation claim, unconfirmed) [Community]
- [G22] https://support.google.com/cloud/answer/13464323 (when verification is not needed)

**Microsoft**
- [M1] https://learn.microsoft.com/en-us/entra/identity-platform/publisher-verification-overview
- [M2] https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app
- [M3] https://learn.microsoft.com/en-us/entra/identity-platform/permissions-consent-overview
- [M4] https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-user-consent
- [M5] https://mc.merill.net/message/MC1097272 (Message Center MC1097272 mirror; rollout mid-July to Aug 2025)
- [M5b] https://office365itpros.com/2025/06/19/app-consent-policy-user-app-consent/ [Community]
- [M6] https://learn.microsoft.com/en-us/entra/identity-platform/refresh-tokens
- [M7] https://learn.microsoft.com/en-us/graph/permissions-reference
- [M8] https://learn.microsoft.com/en-us/entra/identity-platform/mark-app-as-publisher-verified
- [M9] https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/application-properties (logo 215x215 PNG ≤100 KB)
- [M10] https://learn.microsoft.com/en-us/partner-center/verification-responses ; [M10b] https://learn.microsoft.com/en-us/partner-center/enroll/complete-identity-verification
- [M11] https://techcommunity.microsoft.com/discussions/partnercomplianceforum/partner-center-business-verification-stuck-for-40-days-no-way-to-contact-support/4540835 [Community]
- [M12] https://techcommunity.microsoft.com/discussions/partnercomplianceforum/identity-verification-is-pending-for-more-than-12-days/4224285 [Community]
- [M13] https://github.com/TGoodhew/Claude-Hotmail-Connector/issues/62 (2026-10-21) [Community]
- [M14] https://learn.microsoft.com/en-us/graph/metered-api-list
- [M15] https://learn.microsoft.com/en-us/microsoftteams/export-teams-content

**Meta**
- [MT1] https://developers.facebook.com/docs/development/create-an-app/
- [MT2] https://developers.facebook.com/docs/graph-api/overview/access-levels/
- [MT3] https://developers.facebook.com/docs/development/build-and-test/app-modes/
- [MT4] https://developers.facebook.com/docs/development/release/business-verification/
- [MT5] https://developers.facebook.com/docs/resp-plat-initiatives/individual-processes/app-review
- [MT6] https://developers.facebook.com/docs/development/create-an-app/app-dashboard/data-deletion-callback and https://developers.facebook.com/docs/development/terms-and-policies/privacy-policy/
- [MT7] https://developers.facebook.com/docs/resp-plat-initiatives/appreview/tutorial
- [MT8] https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/data-use-checkup/faq
- [MT9] https://www.tryadeli.com/blog/meta-app-review-time (updated 2026-12-01; vendor) [Community]
- [MT10] https://developers.facebook.com/docs/instagram-platform/app-review and https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login
- [MT11] https://developers.facebook.com/blog/post/2024/09/04/update-on-instagram-basic-display-api
- [MT12] https://developers.facebook.com/docs/whatsapp/cloud-api/get-started/
- [MT13] https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits
- [MT14] https://docs.360dialog.com/docs/resources/meta-business-verification.md and https://support.wati.io/en/articles/11463208-meta-business-verification-required-documents-by-country [Community/vendor]
- [MT15] https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform [Community/news]
- [MT16] https://respond.io/blog/whatsapp-chatbot-policy-2026 [Community/vendor]
- [MT17] https://www.saurabhdhar.com/blog/meta-app-review-20-days-2026-what-changed [Community]
