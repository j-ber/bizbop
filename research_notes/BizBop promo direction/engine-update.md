# BizBop evidence delta · `a646887` → `e872e27919dd1065cce882c83634377bcb8b1897`

## 1. What changed, and what can actually be filmed?

### Takeaway

**High confidence in source; no runtime verification.** At the Dec 12, 2026 14:15 CT [merge](https://github.com/devSebb/bizbop/commit/e872e27919dd1065cce882c83634377bcb8b1897), seller economics, conditional recovery and **graduation-photographer prospecting** graduate from vision to engine code. **No new user-visible flow.** The strongest new demonstration once wired is a $90 buyer cap meeting an $11 florist minimum. Photography can lead only as an independently verified, owner-initiated research and **unsent draft** example. [Architecture:7–31][arch] · [Experience:7–117][ui] · [Agent:16–82][agent] · [Prospect:15–74][prospect]

### Cited Findings

**Working-tree addendum only · Dec 12, 2026, 14:19:45 CST · HEAD still `e872e27`, uncommitted, source only.** `git status` showed staged deletion of `/preview` and `preview.ts` and modified `Experience.tsx`. **Best candidate after browser checks:** “Reset demo” → “Add flowers from a neighbor” → “Use the example” → “Confirm details” → $96 → “Request both items” → Bakery “Approve this version” → Buyer enter 90, “Update budget” → $88 Petite; request again, reapprove Bakery, show Florist “Referred by Pecan Porch Bakes” ($24 payout / $22 floor), approve → Buyer summary. `plan`/`transition`, save/reload and “Decline” are now wired in this draft. “Fill the details from my words” calls `/api/brief`; “Find Austin alternatives” calls `/api/discover` on eligible gaps. **No agent UI:** “Save terms” edits units, gross floor and handoff only; no cost, `setGoal`, recovery card, `/api/agent` or photographer lookup. Verify B01–04/B11/B15 and separate L1/L2 before claims. Working-tree line refs at inspection, **not** commit links: [Experience.tsx:160–279](../../src/components/Experience.tsx#L160-L279), [302–461](../../src/components/Experience.tsx#L302-L461), [502–584](../../src/components/Experience.tsx#L502-L584), [BundleReview:105,157](../../src/components/bundle/BundleReview.tsx#L105-L157), [ShopWorkspace:90–148](../../src/components/merchant/ShopWorkspace.tsx#L90-L148). **All remaining findings refer only to committed `e872e27`.**

- Pinned local `git show e872e27:<path> | nl -ba`, `git diff --stat a646887 e872e27`, `git ls-tree` and `git grep`: second parent `d97339d` (PR #7), 20 changed files in engine/routes/tests/docs; no diff in `src/components`, `/` page or `/preview`. README's “no engine/tests” and J3's waiting note are now stale; the **UI lock is not**. Reproduce line references from the pinned commit, not a moving checkout. [Merge diff](https://github.com/devSebb/bizbop/compare/a646887d212a43d3aedb21646b222545fbdcdc2b...e872e27919dd1065cce882c83634377bcb8b1897) · [README:7–18][readme] · [JUAN:3–18][juan] · [Experience:7–117][ui]
- **Filmable path now, based on source and earlier UI log:** `/` Pecan Porch Bakes $64 cake → “Add flowers from a neighbor” → “Use the example” → “View the reference bundle” → labeled $96 before tax / $4 under, one 11 am bakery pickup, flowers by 10:30 → “Demo roles” → Florist → “Waiting for the buyer” and two offers with **gross payout floors**. No parse, computed edit, request, decision, seller goal, cost field, prospect or saved state via these controls. `parseOff`, `referenceReview`, `previewLock` and `nothing` still govern them. “Request both items” disabled; inline budget hidden. [Experience:61–117][ui] · [preview.ts:17–152][preview] · [BundleReview:78–148][review] · [JUAN:112–119][walk]
- **Separate sample only:** `/preview` still mounts fixed `pending`, `ready`, `gap`, `gap-loading`, `shop` panels with inert callbacks. The $88 Petite referral, bakery approval, $24 proposed payout / $22 minimum and invented florist listings are not engine output or a photographer case. Retain “Preview”, “Sample”, “Demo · No order placed” or equivalent explicit labels. [Gallery:3–79][gallery] · [preview.ts:154–227][samples] · [DEMO:5–15][demo]

### Inferences

**Best integrated sequence to verify next** — deterministic, no providers required, expected from code rather than observed footage:

| Action | Expected evidence |
|---|---|
| `makeDemo(today)` → `confirm(sampleBrief(today))` → `request`; switch to florist | $100 cap, cake $64 + Garden $32 = **$96**, $4 left. Florist `review`: **$13** after estimated costs. Distinct current bakery + florist `approve` → `ready` proposal only. [matching.test:19–40][matching] · [agent:44–60][agent] |
| Confirm $90 cap | Fresh `proposed` Petite **$88**, $2 left; **$10** contribution exactly meets default. Prior request and approvals cleared. Request again to show an actionable referral. [matching.test:42–52][matching] · [fixtures:22–36][fixture] |
| Florist previews then confirms **`setGoal(1100 cents)`**, not “Minimum payout” | Old approvals/request cleared. Petite misses by $1; eligible Garden is $6 over cap. Buyer plan **blocked, `gap:"budget"`**, cake retained, $26 allowance, no completed total. Seller `recover`, `item:null`: (1) verify Petite cost can fall **$14 → $13**; (2) ask if buyer chooses **$96**, not $94 or $100. Sorted by dollar difference, not predicted success. No change applied by the suggestions. [agent:16–53,62–68][agent] · [bundle:38–58,79–114][bundle] · [CONTRACT:30–39][contract] |
| Demonstrate a human choice | Cleanest proof: buyer explicitly confirms **$96 cap**, Garden fits exactly, $13 ≥ $11, request again and obtain both decisions. Alternatively, only with a confirmed fictional cost revision, `updateOffer` Petite `variableCostCents:1300` restores $88 and $11. Never show an auto-discount, a saving already achieved or old approvals carrying over. [bundle:48–58,69–115][bundle] · [agent:16–41][agent] |

### Gaps

- The latter sequence needs `loadReferral`/`applyReferral` or equivalent engine adapter, confirmed edits, buyer-safe projections, review/approval handlers, a **new** florist decision/goal/cost UI and tests. Existing `OfferDraft` has only units, minimum and handoff; no `fulfillment` in `BriefFields`. Preserve parsed delivery/null rather than silently defaulting to pickup. [view.ts:71–126][views] · [contracts.ts:68–77][schema] · [referrals:9–39][referrals] · [CONTRACT:20–44][contract]

## 2. Which parts of the florist pitch are real, and when could photography lead?

### Takeaway

The implemented goal is **minimum USD contribution per bouquet**. The system can evaluate a bakery referral or, **without an inquiry**, look for a possible partner. It does not pursue “sell 40 by Sunday,” pool orders or contact anyone. [Agent route:8–35][route] · [agent:44–82][agent] · [CONTRACT:38–44][contract]

### Cited Findings

- **`POST /api/agent`**, 15 s, validated workspace. `action:"evaluate"` calls deterministic `sellerDecision`; `goal` takes trimmed 1–500 character text, e.g. “I need to keep at least $11 per bouquet after expenses.” Claude is **instructed** to question gross revenue, price, percentage, batch targets, stock changes or deadlines. This is a prompt, not a guaranteed semantic rejection. Code checks question and plain nonnegative decimal dollars (≤2 decimals, safe cents, zero allowed). Returns `event:null` + question or revision-bound `setGoal` event + `before`/`after` via `previewGoal`, not a persisted change. Owner confirms; manual `setGoal` needs no model. `prospect` is separate. [Agent route:8–35][route] · [contracts:29–51,61–66][schema] · [agent:85–89][goal] · [CONTRACT:38–41][contract]
- **Economics:** estimated `variableCostCents` **includes handoff**. Garden $32 − $19 = **$13**, gross floor $28, one unit; Petite $24 − $14 = **$10**, gross floor $22, one unit. Cake $64 / $60 floor, two units, cost unknown; contribution test applies only to florist. Both gross floor and `minContributionCents` (default $10) must pass; unknown cost disqualifies that bouquet. One cake + one bouquet; no order-count variable, $12 fee, batch allocation or actual earnings. The pitch's $9/$10 at 3/4 orders is external scenario math, **not** this $10 Petite result. “Shared handoff” is a question about a possible cost reduction, not a grouping algorithm. [fixtures:22–36][fixture] · [CONTRACT:16,48–56][terms] · [bundle:10–13,38–58][bundle] · [agent:9–41][agent]
- **Fulfillment and notices:** Austin `America/Chicago`, fresh sample today +7 calendar days (Dec 12 → 19), 12 guests. Both products, East Austin, pickup only; exact date/time, common bakery, confirmed handoff, ≥2 days' fixture notice (Dec 17 passes; 18 fails), stock, nonexcluded shop and cake capacity. Garden preferred within cap. 10:30 is seller summary copy, not a separate timed logistics check. `wait` before request or after florist approval, `review` only pending and florist not yet approved, `ready` after both; decline excludes that shop until reset and seller `hold` suppresses pursuit. No push notifications or background watch. [fixtures:5–36][fixture] · [bundle:15–58,95–115][bundle] · [agent:44–73][agent] · [SEBASTIAN:26][handoff]
- **Photographer path:** no active brief, no exclusion, eligible florist capacity (available, handoff, floor, known cost, minimum, notice). `prospectOffer` picks highest contribution, normally Garden; it does **not** verify photographer availability or economics at a new site. `sellerDecision.action:"prospect"` has `item:null` and its summary mentions **bakery** even for photography. Actual choice is `POST /api/agent {action:"prospect", workspace, channel:"photography", dismissedHosts:[]}`. Market is **Austin graduation cap-and-gown mini sessions**, not wedding/birthday photography. A blocked or declined sale cannot flow straight into this search. [agent:44–82][agent] · [Agent route:8–23][route] · [prospect:15–40][prospect]
- **Important navigation trap:** `scoutPartners(workspace)` has **no channel argument**, starts bakery, returns a cached lead until dismissed/expired. `dismissLead` clears matching saved lead and remembers up to 20 hosts. An explicit next lookup uses saved `nextChannel` (alternates on review/empty/unverified/no_match; manual retries same channel). Day/revision change invalidates lead, preserves channel and dismissals; `resetScout` clears them. `applyReferral(reset)` writes fresh defaults and resets scout. No automatic follow-up, partner history, website onboarding or outreach. [scout:38–105][scout] · [prospect:39–62][prospect] · [referrals:26–37][referrals]
- **Evidence chain:** fixed public query → Tavily Search ≤5 → batch Extract ≤2 distinct, nondismissed HTTPS hosts, ≤5,000 normalized characters/page → Claude selects `photo_sessions` or no match. Code requires an 8–280 character exact normalized same-page excerpt matching `/grad|session|portrait|photos?/i`; optional constraint separately checked. Austin location, suitability and currency still need human verification. `state:"review"` lead contains page title/host, URL, timestamp, excerpt, optional restriction, offer, price, contribution, cost caution and **template-composed** unsent draft asking about handoff and venue flower rules. Claude selects evidence, not bespoke copy. Date is the florist offer's, not a booked session. [research:26–49][pages] · [prospect:15–74][prospect]

### Inferences

- **Photography could lead if** a tested seller surface explicitly selects `photography` or visibly follows actual bakery rotation, avoids the contradictory bakery summary, and shows a verified current source, retrieval time, meaningful excerpt, relevant restriction/question and “Draft · not sent / confirm handoff cost”. Confirm `review` plus non-null lead, manually compare source, test dismissal/cache and stale response, record SHA/date/model. Keep `manual`/`unverified` to links, `empty`/`no_match` to no verified lead. Separate this idle-capacity branch from the active buyer story; no partner network, paying customer, photographer approval or guaranteed session is evidenced. [CONTRACT:38–44][contract] · [scout:78–105][scout] · [prospect:39–74][prospect]

### Gaps

- No observed source, confirmed business, live `goal` response or photographer UI at this SHA. No schema for sales milestones, sending, follow-ups, conversion reporting or fulfilled orders; last 20 workspace events are edit/decision history. Demo is one shared browser, not secure identities. `offersFor` hides other shops' floor/cost but full workspace goes to the app's agent route; use fictional data, keep economics off buyer/draft surfaces. [contracts:39–51][schema] · [bundle:5–8,113–115][bundle] · [scout:88–92][scout] · [Architecture:23–31][arch]

## 3. What is tested versus merely present?

### Takeaway

**Offline test definitions are present; a passing run on `e872e27`, live evidence and browser integration are not documented.** The last recorded engine checks are TypeScript-only on earlier commits, using a workaround after ENOSPC; all B/L cases remain open in the logs. [SEBASTIAN:3–15][log] · [DEMO:17–30][release]

### Cited Findings

- S1 fixture/confirmation/year rollover, B01–04 and B06 are written. B06 removes stock at **$100** → $36 for flowers, different from $26 at $90. No dedicated goal/recovery/agent/scout/photography tests in the pinned `tests` tree. [contract.test:6–28][testcontract] · [matching.test:19–77][matching] · [tests tree](https://github.com/devSebb/bizbop/tree/e872e27919dd1065cce882c83634377bcb8b1897/tests)
- `POST /api/brief` (10 s): nullable buyer extraction, delivery retained, missing terms questioned. `POST /api/discover` (15 s): **replacement cake/flowers**, not partner scouting. `discoveryFor` uses eligible complement and remaining allowance; route accepts the query, not an independently verified workspace. Tests stub fetch; partial B10/B14 brief, B13 synthetic $45 pickup-only against $36 and source mismatch, invalid inputs and missing credentials. Not proof of provider success. [Brief:5–35][brief] · [Discover:1–5][discover] · [bundle:61–67][bundle] · [offline:3–27][offline] · [brief.test:10–61][testbrief] · [discover.test:13–50][testdiscover]
- **Failure distinction:** `/api/discover` checks Claude configuration before Tavily. `prospect` can search **first**, then fall back to `manual` if Claude fails. Shared wrapper returns 400/503/504 for invalid/unavailable/timeout; scout maps non-OK to `unavailable`, cancellation to `stale`. [research:64–80][research] · [prospect:35–55][prospect] · [provider:30–50][provider] · [scout:93–105][scout]

### Inferences

- Before an integrated capture, require candidate-specific clean build/test/typecheck evidence and browser actions, B01–09/B15 plus new $11 recovery, goal-confirmation, unknown-cost and privacy checks. B10–14 for invalid input, storage/notice expiry, stale edits/reset/role change and provider failure. L1 tests **buyer** Claude, L2 **replacement** discovery; neither covers seller goal or photography. Require separate live proof for each seller claim; L3 independent 1280×720 and 390×844. Label offline and recorded material. [EVALS:9–31][evals] · [DEMO:17–30][release]

### Gaps

- No execution, browser, provider, deployment or later-revision assessment in this static follow-up. No evidence of real fulfillment, profit or a sale. [EVALS:31][evals]

[arch]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/ARCHITECTURE.md#L7-L31
[ui]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/components/Experience.tsx#L7-L117
[agent]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/lib/agent.ts#L9-L82
[goal]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/lib/agent.ts#L85-L89
[prospect]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/server/prospect.ts#L15-L74
[readme]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/README.md#L7-L18
[juan]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/docs/JUAN.md#L3-L18
[preview]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/components/preview.ts#L17-L152
[review]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/components/bundle/BundleReview.tsx#L78-L148
[walk]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/docs/JUAN.md#L112-L119
[gallery]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/app/preview/page.tsx#L3-L79
[samples]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/components/preview.ts#L154-L227
[demo]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/docs/DEMO.md#L5-L15
[matching]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/tests/matching.test.ts#L19-L77
[fixture]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/lib/fixtures.ts#L5-L36
[bundle]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/lib/bundle.ts#L5-L115
[contract]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/docs/CONTRACT.md#L20-L44
[views]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/components/view.ts#L71-L126
[schema]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/lib/contracts.ts#L12-L82
[referrals]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/lib/referrals.ts#L9-L39
[route]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/app/api/agent/route.ts#L8-L35
[terms]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/docs/CONTRACT.md#L16-L56
[handoff]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/docs/SEBASTIAN.md#L26
[scout]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/lib/scout.ts#L38-L105
[pages]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/server/research.ts#L26-L49
[log]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/docs/SEBASTIAN.md#L3-L15
[release]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/docs/DEMO.md#L17-L30
[testcontract]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/tests/contract.test.ts#L6-L28
[brief]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/app/api/brief/route.ts#L5-L35
[discover]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/app/api/discover/route.ts#L1-L5
[offline]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/tests/offline.ts#L3-L27
[testbrief]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/tests/brief.test.ts#L10-L61
[testdiscover]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/tests/discover.test.ts#L13-L50
[research]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/server/research.ts#L64-L80
[provider]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/src/server/provider.ts#L30-L50
[evals]: https://github.com/devSebb/bizbop/blob/e872e27919dd1065cce882c83634377bcb8b1897/docs/EVALS.md#L9-L31
