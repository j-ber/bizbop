# Austin Main Street · 90-second demo

## Rehearse

Use a clean browser and the dated sample. At the event the example pickup is Saturday, December 19, 2026. For later rehearsals use the date shown by sampleBrief(today). Both shops and seller approvals are fictional. Verify live credentials before presenting. Have a labeled offline case available, and identify any recorded evidence as recorded.

| Time | Presenter and action | What the judge should see |
|---|---|---|
| 0–15 s | Juan opens the bakery. “This customer is already buying cake. How can the florist down the street earn the next sale?” Select Add flowers and run Claude on the example | Editable request, 12 guests, East Austin, $100 before tax and an 11 am pickup |
| 15–30 s | Juan confirms and requests the pair. Switch to Bakery and approve | $64 cake + $32 bouquet = $96, $4 left. One approval pending |
| 30–50 s | Sebastian asks the judge to lower the cap to $90. Review the change, request again and approve as both shops | Petite bouquet, $88, $2 left. Both shops had to approve the revised terms |
| 50–65 s | Juan reloads the buyer view. Sebastian then sets both bouquet stocks to zero in florist view | One pickup summary survives reload and then disappears on stock change. $26 remains for flowers at the $90 cap |
| 65–90 s | Run Find Austin alternatives. Open a source and show a restriction or question. “A public listing gives us someone to ask. Only the shop can agree to the handoff.” | Live research or clearly disclosed fallback. No invented stock, replacement or confirmed order |

End on the value of one customer introduction and one planned pickup. The $88 proposal is illustrative. No payments, stock reservations or external messages occurred. The two presenters use the same browser for roles. Two development machines do not share demo state.

## Release record

Juan owns this section. Every item starts open. Add a row with tester, time, tested SHA, case IDs, input or command, observed result and screenshot or receipt location. State failures and unverified behavior, including provider outages.

- [ ] B01–B15 verified on the integrated candidate.
- [ ] L1–L3 verified with live evidence and an independent counterexample.
- [ ] Phone, projector, keyboard, reduced motion and recovery states inspected.
- [ ] npm ci, npm test, npm run typecheck and npm run build pass on that revision.
- [ ] Approved Vercel URL opens in a clean browser and shows the tested revision. Rehearsal timed.
- [ ] Human confirms final host rules and submission deadline, submits and records receipt.

| Time CT | Tester | SHA | Check | Observed result | Evidence | Open issue |
|---|---|---|---|---|---|---|
| Dec 12, 1:54 pm | Claude Code session, Juan's lane | 0eecea2aa9918276241d09c77eddbda2dbc9a3fb | Preview deploy only. No B or L case. `vercel inspect https://bizbop.vercel.app`, then a browser pass on the live URL | Deployment dpl_4M43YjU2Jm5cUjMDpGKEsdZHBC1s Ready on project `bizbop`. Storefront, request form, labeled Preview review and shop views load. Console empty | [Juan's log](JUAN.md), checkpoint 2 | Not the integrated candidate. No engine, routes, tests or provider keys. Every box above stays open |
| Dec 12, 2:24 pm | Claude Code session, Juan's lane | b14cc5f656c35a8cd5391a2183a895a3a3ce22b1 | B01–B04 and B06 on the live URL, browser only. Deployed from a clean clone of that commit | Example confirmed gives "$96 before tax · $4 under budget". Request, bakery and florist approvals give "Both shops approved this proposal". Budget 90 gives "$88 before tax · $2 under budget" with decisions cleared. Both bouquet stocks at 0 give the flowers gap and "$26 left for flowers within your $90 budget". No failed or third-party requests. Console empty | [Juan's log](JUAN.md), last table row | No request was sent to the live routes. No provider keys on Vercel, so L1 and L2 are open there. B05, B07–B09 and B12–B15 not walked. Boxes above stay open |
| Dec 12, 2:30 pm | Claude Code session, Juan's lane | `main` 1043d6e (code e019eb23695a8285120276584be6fb8e85f856c4) | Live URL after merging PR #8, browser only. Deployed from a clean clone of `main`. `npm test` 44 passed, typecheck 0, build 0 at e019eb2 | B01 "$96 before tax · $4 under budget". An un-applied budget edit removes the request button. Both approvals give "Both shops approved this proposal". Budget 90 gives "$88 before tax · $2 under budget". Both bouquet stocks at 0 give the flowers gap and "$26 left for flowers within your $90 budget". No failed or third-party requests. Console empty | [Juan's log](JUAN.md), last table row | No request sent to the live routes. No provider keys on Vercel and the local Anthropic key is rejected, so L1 and L2 are open. B05, B08, B09, B12–B14 not walked in a browser. Boxes above stay open |
| Dec 12, 2:31 pm | Claude Code session, Juan's lane | `main` ab127a7 | Live URL with the product photos, browser only. Deployed from a clean clone of `main` | Deployment bizbop-du95d9icu Ready and aliased to https://bizbop.vercel.app. Photos load on the storefront, both reviews and the florist view. B01, both approvals, B03 and B06 pass. No failed or third-party requests. Console empty | [Juan's log](JUAN.md), last table row | L1 and L2 still open: no working Anthropic key, no provider keys on Vercel. Rehearsal not timed. Boxes above stay open |
