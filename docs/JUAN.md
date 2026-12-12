# Juan · storefront and integration

Current — J3 and J4 PARTIAL. Everything is on `main` at ab127a7 (PR #11) and live at https://bizbop.vercel.app, deployed from a clean clone of that commit at 2:30 pm CT, Dec 12. `main` now holds the engine-backed screens, the review fixes (8f8ae88), the engine lane's update 28aacf5 and the product photos from PR #9, merged by this session on the founder's instruction. Walked in the browser: B01, B02, B03, B04, B06, B07 and parts of B10, B11 and B15. Not walked: B05, B08, B09, B12, B13, B14. Blocker — the Anthropic key in .env.local is rejected with "This API key is not scoped to a workspace" (rechecked 2:28 pm), so Claude parsing is unavailable and research leads come back unverified. Tavily works. Vercel has no provider keys. Not integrated — the engine lane's florist goal, seller decision card and partner search (/api/agent), and its researchGap helper in src/lib/discovery.ts. Next — rerun L1 and L2 once a workspace-scoped key is in, add the three keys to Vercel with the founder's approval, redeploy. Open — host deadline not confirmed, 3 pm CT assumed. Follow [the pair plan](PAIR.md).

- [x] J1 Confirm base SHA with Sebastian, deadline and push remote. Scaffold once with scripts, lockfile, .gitignore and blank .env.example. Verify the shell and publish its SHA. *(Published to origin at 1:43 pm, see checkpoint 1. The founder chose origin over the j-ber fork. Host deadline still unconfirmed.)*
- [x] J2 Build storefront, sample request, editable buyer fields, one-pickup layout and shop switch. Check phone and projector views. *(Preview only with fixed reference values, see checkpoint 2. Real keyboard and screen reader not checked.)*
- [ ] J3 Integrate the shared engine. Walk B01–B09 and B15. Show both approvals, smaller bouquet and shop-specific terms. Verify no stale pickup summary. *(Integrated and live. B05, B08 and B09 not walked, so the box stays open.)*
- [ ] J4 Wire Claude and Tavily routes. Check B10–B14, storage recovery, stale responses and source panel. Record L1 and L2 evidence. *(Wired. Tavily returns real pages. Claude has not answered once because the key is rejected, so L1 and L2 are open.)*
- [ ] J5 Publish the integrated candidate. Collect L3 findings. Run the clean release checks in [DEMO.md](DEMO.md), fix owned regressions and capture screenshots.
- [ ] J6 Verify approved Vercel URL, rehearse the 90-second story, prepare implementation PR and support human submission. Record receipt.

| Time CT | Task and tested SHA | Expected case | Rerun and actual evidence | Blocker or next handoff |
|---|---|---|---|---|
| Dec 12, 1:42 pm | J1 shell · c4899bb95a49253dda5f74fc12ec2569c25ec20c | Shell installs from the lockfile, typechecks, builds and renders with no credentials. No B cases yet | Clean clone at that SHA with no env file: `npm ci` 0, `npm run typecheck` 0, `npm run build` 0, `npm test` 1 (no test files, expected). `npm run start` served `/` and `/icon.svg`. Details in checkpoint 1 | Not pushed. Needs founder approval and remote choice |
| Dec 12, 1:43 pm | J1 publish · handoff ce65d6087e69127d91a01523a1725956968e9d9b | Branch visible to both builders | Founder approved origin. `git push -u origin build/experience` exit 0. `git ls-remote --heads origin build/experience` returned ce65d60…, equal to local HEAD | Sebastian can merge c4899bb |
| Dec 12, 1:56 pm | J2 screens · 0eecea2aa9918276241d09c77eddbda2dbc9a3fb | Storefront, request form, one-pickup review and Demo roles render and navigate at phone and projector sizes. No B cases | `npm run typecheck` 0, `npm run build` 0, `npm test` 1 (no test files). Browser run on the production build at 390 × 844 and 1280 × 720. Details in checkpoint 2 | J3 blocked on the engine SHA |
| Dec 12, 1:58 pm | Coordination · no code change | `main` and the PR reflect the work | Found `main` at a0ceee0: PR #4 merged the shell (c4899bb, ce65d60) at 1:50 pm. Opened PR #5 for the screens (0eecea2, e463c26) into `main`, mergeable. Founder assigned the engine lane to the other builder in parallel. Decisions and his start steps written to README | Engine lane starts from `main` after #5 merges |
| Dec 12, 2:08 pm | J3 prep · 6372f6e (screens 6960de3) | Remaining screens render from fixed samples at both sizes. No B case | `npm run typecheck` 0, `npm run build` 0 with routes `/` and `/preview`. Browser on the production build of 6960de3: /preview at 1280 wide and 390 wide shows pending, approved, gap with placeholder research, loading, error and the florist's request review. No horizontal overflow, no control under 44 px, console empty. Helpers in 6372f6e (format, storage, api) typecheck only, not exercised in a browser. Home flow unchanged and still locked. Not deployed: the live site is still 0eecea2 | Founder merged #5 and #6, `main` at 250dab6. Waiting on the engine's first SHA |
| Dec 12, 2:22 pm | J3 and J4 wiring · b14cc5f656c35a8cd5391a2183a895a3a3ce22b1 | B01–B04 and B06 visible on screen from the real engine. Live parse and research | `npm test` 19 passed, `npm run typecheck` 0, `npm run build` 0. Browser on the production build at localhost with a clean saved state. B01: example confirmed gives cake + Garden, "$96 before tax · $4 under budget", no decisions. B02: after the request the bakery approves and its approve button is gone, buyer shows one Approved and one Waiting, florist approves, buyer shows "Both shops approved this proposal". Stock unchanged at 2, 1, 1. B03: from that state budget 90 gives revision 2, cake + Petite, "$88 before tax · $2 under budget", request and both approvals cleared, bakery has nothing to approve. B04: 88 gives "exactly on budget". 87.99 gives the budget gap with no total and no request action. B06: Garden stock 0 keeps $88 and clears approvals. Petite stock 0 gives the flowers gap, "$26 left for flowers within your $90 budget", cake kept. B10 in part: budget "abc" is refused on the form. B11 in part: reload after both approvals still shows the approved $88. Reset restores stock, request and approvals. L2 in part: Find Austin alternatives returned two real Austin pages through Tavily with source links, marked research only, with no excerpt because the Claude step failed. L1 failed: /api/brief answered "Service unavailable". A direct SDK call with the same key and model returned 400 "This API key is not scoped to a workspace". B01 and B02 used real pointer clicks. The rest used input events sent from script, because the tool's text entry appends instead of replacing | Founder to replace the Anthropic key. Then rerun L1 and L2 |
| Dec 12, 2:27 pm | Review fixes and engine update · e019eb23695a8285120276584be6fb8e85f856c4 | No request or approval against terms that differ from what is on screen. B07 | Read-only reviewer on b14cc5f found four blocking issues, all in this lane. Fixed in 8f8ae88, then merged the engine lane's 28aacf5 (three commits, engine paths only). `npm test` 44 passed in 6 files, `npm run typecheck` 0, `npm run build` 0. Browser on the production build at localhost, clean saved state, input events sent from script. Budget typed as 90 but not applied: "Request both items" is gone, the summary says "Budget edited, not applied", nothing is requested, Undo restores 100. Florist with Garden units typed as 0 but not saved: approve and decline are disabled, nothing is approved, "Undo term edits" restores them. B03 on the updated engine: "$88 before tax · $2 under budget", note "Petite fits the budget. Garden would exceed it. New total $88." B07: florist declines a pending $96 request, florist sees "You declined this request", buyer sees the flowers gap with "$36 left for flowers within your $100 budget" and no Petite substitution. Units 9007199254740992 are refused with a message and stock stays 2, 1, 1. Storefront after a decline says "See whether a florist down the street can add flowers" and its action reads "View current request". Console empty. Not verified in a browser: the late-parse cancellation and the unanswered cake or flowers choice, because Claude parsing cannot return a reply with the current key | Merged to `main` as 1043d6e. Deploy and live check in docs/DEMO.md |
| Dec 12, 2:31 pm | Photos merged and live · `main` ab127a7 (code 3bead8c) | Photos load at both sizes and the journey still works on the live URL | PR #9 (photos, not this session's work) merged into build/experience with no conflicts after viewing all three images. `npm test` 44 passed, typecheck 0, build 0. Local production build at 1280 × 720 and 390 × 844: photos load, storefront actions above the fold, no horizontal overflow, console empty. In a frame where the browser denied storage the footer read "Session only: this browser is not saving the demo, so a reload starts over." (B11 denied-storage path). Live URL after deploying ab127a7: cake photo on the storefront, cake and Garden on the $96 review, Petite on the $88 review (loaded in 335 ms on first request), florist thumbnails load. B01, both approvals, B03 and B06 pass there. No failed or third-party requests, console empty | Founder to replace the Anthropic key and add keys to Vercel |

## Checkpoints

### J2 image follow-up · product photos

Started Dec 12, 2:09 pm CT, `feat/bizbop-product-photos` from `250dab6`. Expected: local cake, Garden and visibly smaller Petite images on the storefront, buyer review and shop previews, without distortion. Visual checks only, not B01/B03 acceptance.

Baseline: `npm ci`, `npm run dev -- --hostname 127.0.0.1 --port 3296`, then Add flowers → Use the example → View the reference bundle → Bakery → Florist. At 390 × 844 and 1280 × 720 the inline drawings rendered without broken URLs or horizontal overflow. `npm test` exited 1 (no tests at that SHA). The default generator returned “Invalid credential”. With the founder’s OK, Codex generated all three originals. Converted them to WebP and checked the center crops at 88, 120 and 266 px. Fast-forwarded to `d97339d` after PR #7 added the engine and tests.

**Verified Dec 12, 2:25 pm CT · `00726e327b922c6e333e2cb8b8240b5cce49dc9c`.** `npm run typecheck`, `npm run build` and `npm test` passed (19 offline tests). `npm run start -- --hostname 127.0.0.1 --port 3297`, GET `/`, then repeat the preview steps above at 375 × 667, 390 × 844, 844 × 390, 768 × 1024 and 1280 × 720. On short screens scroll to each product. An initial check timed out waiting for offscreen lazy images; each decoded when scrolled into view. No failed image requests or horizontal overflow. Hero showed the flames and stand; review images were 120px or 267px square. Both 88px florist thumbnails were distinct. Both storefront actions fit at 390 × 844, 768 × 1024 and 1280 × 720. Review found no blockers. Next: merge the photo PR with the experience work and recheck the $88 Petite review on the integrated UI. No deployment or live checks.

### 1 · J1 shell

```
STATUS: PARTIAL
Time: Dec 12, 2026, 1:42 pm CT (started 1:35 pm)
Agent: Claude Code session in Juan's lane, run on Sebastian's machine (git user devSebb)
Branch: build/experience, local only
Task ID: J1
Acceptance cases: none. B01–B15 and L1–L3 need the engine and routes
Tested code SHA: c4899bb95a49253dda5f74fc12ec2569c25ec20c
Accepted base SHA: 9db75965a4e4b372d8fc9a41e230eef78b31f8ed (equal to origin/main at 1:31 pm, the only remote branch)
Expected result: an in-place Next.js shell that installs from the committed lockfile, typechecks,
  builds and renders a branded page with no credentials, leaving the engine lane's paths empty
```

**Changes.** package.json, package-lock.json, tsconfig.json, next.config.ts, vitest.config.mts, .gitignore, .nvmrc, .env.example, src/app/layout.tsx, src/app/page.tsx, src/app/globals.css, src/app/icon.svg, README.md. An empty .env.local template exists on this machine only and is ignored.

**Runtime and versions.** Node 26.8.1, npm 11.19.0 on this machine, with no Node 22 or version manager installed. Node 22.24.0 was run once through npx. Lockfile resolves next 16.5.1, react and react-dom 19.3.1, zod 4.6.7, @anthropic-ai/sdk 1.20.0, @fontsource-variable/fraunces 5.3.2, @fontsource-variable/dm-sans 5.3.1, typescript 7.0.2, vitest 5.1.2, @types/node 22.20.8, @types/react 19.3.3, @types/react-dom 19.3.0. The two font packages are additions to the ARCHITECTURE list. They self-host OFL-1.1 fonts so a build never fetches fonts.

**Verification and observed result.**

1. Clean clone of c4899bb with no .env.local, Node 26.8.1. Rerun with `git clone <repo> v && cd v && git checkout c4899bb95a49253dda5f74fc12ec2569c25ec20c && npm ci && npm run typecheck && npm run build && npm test`.
   - `npm ci` exit 0, 73 packages.
   - `npm run typecheck` exit 0.
   - `npm run build` exit 0. Static routes `/`, `/_not-found`, `/icon.svg`. No provider code exists, so no provider calls.
   - `npm test` exit 1, "No test files found". Expected until the engine lane adds tests.
   - `git status` clean after the build.
   - `npm run start -- -p 3211`, then GET `/` returned the storefront text and GET `/icon.svg` returned the mark.
2. Browser, OpenCode in-app Chromium, `npm run dev`, working tree before commit. Page loaded inside same-origin frames sized 390 × 844 and 1280 × 720. Both: no horizontal overflow, content fits without vertical scroll, console empty, Fraunces and DM Sans loaded, no requests to other hosts. One column at 390, two columns at 1280. Three edits followed this check (dev badge off, skip link focus rule twice). None changes layout. The sized check was not repeated after them.
3. Browser, production build of the tree that became c4899bb: console empty, no failed or external requests, both fonts loaded, one h1, skip link target `#main` exists, no dev badge.
4. `git check-ignore -v .env.local` matches `.env.*`. `.env.example` matches the `!.env.example` exception and holds three blank values. A scan of files to commit found no key-like strings or `NEXT_PUBLIC_` provider names.
5. `git diff --quiet 9db7596 -- AGENTS.md CLAUDE.md ARCHITECTURE.md docs/PRODUCT.md docs/PAIR.md docs/CONTRACT.md docs/EVALS.md docs/DESIGN.md docs/DEMO.md docs/SEBASTIAN.md` exit 0. Nothing exists under src/lib, src/server, src/app/api or tests.
6. Read-only reviewer agent on the working tree: no blocking findings. Two notes, see below.
7. Node 22.24.0, same clean clone at c4899bb, 1:41 pm. Rerun with `npx -y -p node@22 -c 'node -v; npm run typecheck; npm run build; npm test'`. Typecheck exit 0, build exit 0, test exit 1 with "No test files found". Nothing was installed globally.

**Passing.** Planning documents preserved. Base and branch confirmed. Package config, lockfile, strict TypeScript, `@/` alias in tsconfig and Vitest. App Router starts in dev and production. Token foundation and branded page render. `npm ci`, typecheck and build pass. Starts with no credentials. Root URL responds. No console errors. Env files safe. Engine paths untouched. README matches these steps.

**Failing or unverified.**

- Not published. No push was attempted.
- `npm ci` under Node 22: not run. Item 7 reused the node_modules that Node 26 installed.
- Visible focus on a real keyboard Tab: not verified. The tool's tab reports `document.hasFocus()` false, so `:focus` styles never apply and key presses are refused. The built stylesheet contains `.skip-link:focus` and the global `:focus-visible` ring. Check by hand in a normal browser.
- Reduced motion: the media rule is present. Its effect was not observed.
- Vercel: nothing deployed or configured.
- Deadline and push remote: not confirmed by a human.

**Self-review.**

- `next dev` 16.5 appended two managed blocks to the shared AGENTS.md. Fixed in next.config.ts with `agentRules: false` and `experimental.agentUpgrade: false`. The next `next dev` run removed the blocks. AGENTS.md is byte-identical to the base. The pointer to `node_modules/next/dist/docs/` moved to README.
- Reviewer note 1, fixed: the skip link focus outline was peach on paper at about 1.4:1. It now uses the green focus color.
- Reviewer note 2, open: `engines.node` is `>=22.12`, so Vercel may pick a newer major than the Node 22 target. Decide at J6. `22.x` pins it but warns on Node 26 installs.
- A first production check ran against a stale build because the CSS edit and the build were started together. Rebuilt in order and rechecked. Item 3 is the recheck.
- One inspection command (Homebrew node listing, `git stash list`, .env.local presence) was rejected with "Blocked by configuration policy". Not retried. An earlier listing had already shown no env files.
- `npm ci` warns that fsevents has an install script not covered by allowScripts. It is an optional macOS file watcher. Dev and build worked without approving it.

**Known limitations.** The page is static. `$64`, the shop name and the item come from a presentation-only constant in src/app/page.tsx copied from the contract. J3 replaces it with `makeDemo(today)`. No images, components, state, persistence or actions yet. No linting.

**Dependencies.** Engine exports and fixture from Sebastian for J3. Routes for J4. A human for push approval, deadline and Vercel.

**Next action.** Publish c4899bb and the log commit after approval, confirm the remote SHA, then start J2. **Next owner.** Founder for approval, then Juan's lane.

**Handoff to Sebastian.** Nothing is on a remote yet, so `git fetch` from GitHub will not find this. On this machine: `git switch -c build/engine 9db7596 && git merge --no-edit c4899bb95a49253dda5f74fc12ec2569c25ec20c && npm ci`. After publication use the fetch line in [PAIR.md](PAIR.md) with the real remote. Add only your own paths. Import with `@/lib/...`. Put tests in `tests/**/*.test.ts`. `npm test` turns green with your first passing test. Do not edit package.json or the lockfile. Ask this lane for any new dependency. Create your own .env.local from .env.example.

**Do not overwrite.** .env.local on any machine. AGENTS.md and the other shared documents.

**Running processes.** None. Dev and production servers on ports 3210 and 3211 were stopped.

**Resolution, 1:43 pm.** The founder approved publishing to origin (devSebb/bizbop) instead of the j-ber fork named in PAIR.md, because this session runs on the devSebb machine. `git push -u origin build/experience` succeeded and the remote head was confirmed at ce65d6087e69127d91a01523a1725956968e9d9b. Sebastian can now use `git fetch origin build/experience` and `git merge --no-edit c4899bb95a49253dda5f74fc12ec2569c25ec20c`. The "not published" lines above describe the state before this.

### 2 · J2 screens preview and first Vercel deploy

```
STATUS: PASS for J2 as a preview. Nothing engine-backed exists, so every B and L case stays open
Time: Dec 12, 2026, 1:56 pm CT (started 1:45 pm)
Agent: same Claude Code session, Juan's lane on the devSebb machine
Branch: build/experience
Task ID: J2, plus the founder's 1:44 pm request to create the Vercel project and go live
Acceptance cases: none passed or attempted. B01–B15 and L1–L3 need the engine and routes
Tested code SHA: 0eecea2aa9918276241d09c77eddbda2dbc9a3fb
Expected result: storefront with both actions, request form with a labeled fictional example and
  editable fields, the one-pickup pair layout and a Demo roles switch, usable at 390 × 844 and
  1280 × 720, with preview state labeled and no business logic in the frontend
```

**Changes.** src/components (Experience, view, preview, storefront/Storefront, buyer/RequestForm, bundle/BundleReview, merchant/ShopWorkspace, shared/DemoRoles, shared/illustrations), src/app/page.tsx, src/app/globals.css, vercel.json, README.md, docs/DESIGN.md.

**How it is built.** Components take display-ready text shaped by src/components/view.ts. src/components/preview.ts holds fixed strings copied from the contract and does no arithmetic. src/components/Experience.tsx tracks only the role, the buyer step and unconfirmed form text. J3 deletes preview.ts and feeds the same components from the engine.

**Verification and observed result.**

1. `npm run typecheck` exit 0. `npm run build` exit 0. `npm test` exit 1, "No test files found".
2. Browser, production build of the tree committed as 0eecea2, page in frames sized 390 × 844 and 1280 × 720.
   - Storefront: both actions visible without scrolling at both sizes. "Keep cake only" shows "Cake only. Nothing was ordered or reserved." and stays on the cake.
   - "Add flowers from a neighbor" opens the form and focus moves to its heading. "Use the example" fills the text and all five fields.
   - With the budget edited to 90, "View the reference bundle" opens the review. Focus lands on "Two local shops, one pickup." The Preview notice is tied to that heading, is inside the viewport and comes before "$96 before tax · $4 under budget". "Request both items" is disabled with its reason beside it.
   - Products stack at 390 and sit side by side at 1280. No horizontal overflow. Console empty.
3. Browser, real pointer clicks in a normal tab: the same path works. Switching to Bakery or Florist shows "Waiting for the buyer" and that shop's own terms. Focus stays on the role switch. Returning to Buyer keeps the step.
4. Shop views: the florist view lists $28 and $22 and never contains $60. The buyer screens contain no minimum.
5. Dev build before the review fixes: no button, field or role option measured under 44 px in either size. Not re-measured after the fixes, which did not change control sizes.
6. Protected documents still match base 9db7596. Nothing exists under src/lib, src/server, src/app/api or tests.

**Review.** Read-only reviewer on the uncommitted diff. One blocking finding, fixed and rechecked in item 2: the Preview notice used to come after the heading that takes focus. Also fixed: role change no longer steals focus from the role switch, the form button says what it does in preview, field borders moved from 1.8:1 to 3.8:1, products stack on a phone, README status.

**Failing or unverified.**

- Real keyboard use (Tab order, arrow keys in the role switch, visible focus) and screen readers. The tool browser cannot send keys to an unfocused page.
- Reduced motion.
- Every engine-backed behavior: matching, totals from input, requests, approvals, budget change, stock gap, research, saved state.
- Product photography. Image generation failed three times at 1:45 pm with "Invalid credential". Not retried. Original SVG illustrations ship instead, see DESIGN.md.

**Vercel.**

- Project `bizbop` created under the devsebbs-projects team at 1:46 pm. It is not connected to the Git repository. Deploys are manual CLI uploads.
- First deploy failed: "No Output Directory named public". A project made with `vercel project add` has no framework preset. Fixed with vercel.json `"framework": "nextjs"`.
- Second deploy at 1:48 pm succeeded from a clean clone of c4899bb plus that vercel.json. GET https://bizbop.vercel.app/ returned the shell page.
- Third deploy at 1:53 pm from this checkout at 0eecea2, with only this log uncommitted: deployment dpl_4M43YjU2Jm5cUjMDpGKEsdZHBC1s, status Ready, target production, aliased to https://bizbop.vercel.app. Rerun the check with `vercel inspect https://bizbop.vercel.app`.
- Live check at 1:54 pm in a browser on https://bizbop.vercel.app: storefront loads, the form opens, the example fills, the review shows the Preview notice with "$96 before tax · $4 under budget" and a disabled request button, and the Florist role shows its own two bouquets. No failed requests, no requests to other hosts, both fonts loaded, console empty. Only client-side clicks were made. Nothing was written anywhere.
- Vercel runs the project on Node 26.x, chosen from `engines.node >=22.12`. The plan names Node 22. Both versions build this code. Pin `22.x` in package.json if the deployed runtime must match the plan.
- No provider keys are set on Vercel. None are needed until the routes exist. Setting them needs separate approval.
- Vercel warns that `engines.node >=22.12` will follow new Node majors. Still open from checkpoint 1.
- `vercel link` in this directory appended `.vercel` and `.env*` to .gitignore. The second pattern would have re-ignored .env.example, so .gitignore was restored. It also added `VERCEL_OIDC_TOKEN` to the local .env.local next to the three existing names. That file is ignored and untracked. It was left as the CLI wrote it and its values were never read.

**Known limitations.** The review always shows the $100 reference request, whatever the form says, and says so. Shop views have no approve or decline. Nothing is saved to the browser.

**Next action.** J3 as soon as an engine SHA exists. **Next owner.** Sebastian for the engine SHA, then Juan's lane.

**Handoff.** `git fetch origin build/experience` and check out 0eecea2 or later. `npm ci && npm run dev`. To redeploy from a linked checkout: `vercel deploy --prod --yes`. Do not put real shop names, real prices or provider keys in src/components/preview.ts.

**Running processes.** None.

## Contract questions for Sebastian

CONTRACT.md is unchanged. These are requests to its owner. Each lists the smallest change this lane can build against. Reply with the SHA to consume.

| # | Gap | Smallest proposal | Cases |
|---|---|---|---|
| 1 | A parsed delivery request has no field, so confirming it could become a pickup | Add `fulfillment: 'pickup' \| 'delivery' \| null` to Brief. `plan` returns edit with a reason unless it is `pickup` | B10 |
| 2 | Blocked plans carry no items, so the UI cannot show the retained cake from engine data | Add `previewOfferIds: string[]` to Plan. Eligible items of the category that is not missing. Never totalled | B06 |
| 3 | The research allowance is arithmetic the UI must not do | Add `allowanceCents: number \| null` to Plan. Null when research is not offered | B06, B13 |
| 4 | Cake research cannot respect serving size | Optional `guests` on the /api/discover request, used only for `category: 'cake'` | B09 |
| 5 | Time matching and failed notice share the pickup gap | Confirm exact `HH:mm` string equality and that failed notice is blocked with gap `pickup`. Name notice in `reasons` so the UI can show the right sentence | B08, B09 |
| 6 | One-day and two-day notice need a clock | Keep `makeDemo('2026-12-12')` fixed and vary the `today` argument. `2026-12-17` passes, `2026-12-18` blocks. `today` is always an Austin `YYYY-MM-DD` string | B09, B11 |
| 7 | Cake only must leave the bundle flow without implying checkout | No event and no Plan status. The UI returns to the storefront card and leaves the workspace untouched. Confirm | B10 |
| 8 | Every offer carries `floorCents` in one browser | No schema change. Export a pure selector such as `offersFor(workspace, viewer)` that omits floors the viewer does not own. The buyer view and /api/discover never receive one | B05 |

### 3 · Sample accounts and the business home

```
STATUS: PASS in a local browser for the account flow below. Not deployed. Live Claude and Tavily not checked
Time: Dec 12, 2026, 2:55 pm CT
Agent: Claude Code session in worktree bizbop-accounts, branch build/accounts from upstream/main 8d1de34
Task: founder request to replace the Demo roles switch with seeded accounts and make the business home the strongest screen
Cases walked in the browser: B01, B02, B03 (buyer, bakery and florist each in their own route)
```

**What changed.**
- `/` is now an account picker.
- `/buyer`, `/bakery` and `/florist` are separate prerendered routes. Each can open in its own tab.
- The masthead role switch and ShopWorkspace are gone. Bakery and florist share one business home:
  - goals with meters;
  - "Needs your attention", with the agent's recommendation, the bundle lines, payout, cost and kept amount, and the terms it was checked against;
  - Approve, Edit terms, Defer and Decline;
  - inventory and private terms with inline edit, including estimated cost;
  - "Still needed";
  - agent activity.
- The florist's uncommitted agent desk work (Claude goal box, recovery options, Tavily partner research) was kept and folded into that home.
- The repeated Demo and Preview labels were removed. One disclosure lives on the picker and in the account menu.
- New palette tokens: cream #FAF1E6, paper #FDFAF6, pale sage #E4EFE7, sage #99BC85. Sage is used for fills and dots only, never as text.

**Account separation is UI-level only.**
- All tabs in one browser share `bizbop.austin.v1`. Each tab follows the others through the `storage` event.
- Every write re-reads storage, then runs `transition`. A tab that is behind gets "This changed in another window" and adopts the latest version instead of overwriting it.
- `allowed(account, event)` in src/components/workspace.ts blocks:
  - the buyer from approving;
  - a shop from acting for the other shop;
  - anyone but the florist from setGoal.
- A shop's home only reads its own terms through `offersFor`.
- Buyer-visible engine reasons that mention a shop's terms are reworded.
- This is **not** access control:
  - every tab can read every saved term through browser tools;
  - /api/agent receives the whole workspace, including the bakery floor;
  - the shared scout key holds the florist's lead economics.
- Defer is per-account screen state for the current revision only. It does not change the proposal.

**Verification (exact reruns).**
- `npm test`: 51 passed. New tests/accounts.test.ts covers A01 (allow-list), A02 (no cross-shop private terms) and A03 (pending economics).
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, routes `/`, `/buyer`, `/bakery`, `/florist`. The first attempt failed with ENOSPC (disk full). It passed after removing this session's temp files.
- Browser walk on the dev server, port 3217, at 1280 × 800:
  1. The buyer example gives "$96 before tax · $4 under budget". Request both items.
  2. The bakery sees "One opportunity needs you" and approves. A second buyer window updated live to "Pecan Porch Bakes Approved".
  3. The florist sees $32 − $19 = $13 against its $10 goal and approves. The buyer shows "Both shops approved this proposal".
  4. Budget 90 gives "$88 … $2 under budget".
  5. Stale-tab check: saved state was advanced behind the buyer tab, then Request was clicked. requestedRevision stayed null and the tab showed the sync notice.
  6. Bakery DOM contains none of $28/$22/$19/$14/$13. Florist DOM has no $60.
- Also looked at 375 × 812 and 1920 × 1080. Console empty.

**Open.**
- L1 and L2 (live Claude and Tavily): no keys on this machine, so only the unavailable states are reachable.
- Claude does not write recommendation explanations. They are deterministic text built from engine output, because no explain route exists in the engine lane.
- Bakery has no Claude goal route.
- Real keyboard and screen reader pass not done. B04–B15 not re-walked on this branch.
- PRODUCT.md still says "Skip accounts" and CONTRACT.md says "one active demo writer". Both conflict with this request and need their owners' sign-off.
- tests/accounts.test.ts and tests/desk.test.ts sit in the engine lane's tests folder. Flagged for Sebastian.

**Handoff.** Branch `build/accounts` in worktree `../bizbop-accounts` (base 8d1de34). Not pushed and not deployed. The founder decides push, PR and deploy.
