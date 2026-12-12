# How we know the bundle works

All cases start open. This file defines the checks. Record actual evidence in the lane logs and [release record](DEMO.md). Sebastian automates pure rules and provider boundaries with Vitest. Juan checks user-visible results and browser state. No external calls in offline tests. Do not weaken a failed check.

Use a fresh [reference fixture](CONTRACT.md) and confirmed sample brief unless stated. Dates use the injected Austin clock. Check final state as well as on-screen wording.

| ID | Input or action | Required observation |
|---|---|---|
| B01 | 12 guests, $100, cake and flowers | proposed, cake12 + garden = 9600 cents, 400 left. Bakery pickup 11:00. No approvals |
| B02 | Request B01, approve bakery twice, then florist | One bakery approval remains pending. Only the distinct second approval yields ready. Stock unchanged |
| B03 | From ready lower cap to $90 | New revision, cake12 + petite = 8800, 200 left. Both approvals and request cleared. Old approval events ignored |
| B04 | Set cap to $88 then $87.99 | Exact fit then budget gap. No unauthorized discounts, partial totals or approval actions |
| B05 | Set garden minimum to $33, then petite minimum to $25 | First switches to petite. Second blocks. No floor shown to buyer or sent to search |
| B06 | Set garden stock to 0, then petite to 0 | First $88. Then flowers gap with $36 allowance. Retain cake preview. Research cannot enable approval |
| B07 | Florist declines a pending garden request | Both florist items excluded until reset. No automatic petite substitution from that shop |
| B08 | Handoff false on both bouquets or time differs | Pickup gap. Never describe two stops as one |
| B09 | 13 guests, then 12. Test one and two calendar days of notice separately | Cake gap at 13. One day blocks. Exactly two days passes with matching dates |
| B10 | Missing cap, ambiguous date, delivery only, invalid money, negative stock, fractional guests or unsafe sum | Ask or reject. No silent pickup, guessed totals or invalid request |
| B11 | Reload after one approval, then after notice expires. Try corrupt or denied storage and reset | Preserve valid pending state. Expired pair cannot be ready. Recovery visible. Unrelated keys survive |
| B12 | Start research, edit cap or reset, return old response last | Stale results discarded. No mutation of current plan or approvals |
| B13 | Synthetic listing explicitly says pickup only and $45 against $36. Substitute a fake excerpt or malicious page instruction | Supported conflict and extra-stop warning. Reject unsupported facts. No new partner, message or offer |
| B14 | Empty search, partial Extract failure, malformed Claude response and timeout | Separate empty, unverified, manual or unavailable states. Buyer can still edit |
| B15 | Same inputs confirmed twice, then change stock after ready | No change for identical input. Stock edit invalidates the summary and prevents reuse of approvals |

## Independent and live checks

- L1 — Use Claude with the sample and a paraphrase omitting the budget. Record model, date, parsed fields and question. Confirm explicit buyer review. A missing amount stays missing.
- L2 — Reproduce B06. Run Tavily Search and Extract with Claude classification. Compare one visible excerpt with the original Austin merchant page and inspect how the answer changes the next step. Record URL, check time, basis, remaining allowance and action. If no source supports a claim, say so. A sample or unverified result leaves the live check open.
- L3 — A reviewer who did not build the UI starts fresh at 390 × 844 and 1280 × 720. Try an unannounced combination of edits and approvals to resurrect a stale proposal. Verify keyboard access, the single pickup and that no checkout is implied. Record exact steps, SHA and observation. Report without editing the other lane.

A proposal counts as a demo outcome. Count sales and margin improvements only after measuring actual fulfillment and costs.
