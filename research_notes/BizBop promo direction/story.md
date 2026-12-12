# BizBop: whose customer is the florist missing?

## Which story should the founder tell?

### Takeaway

**Keep Juan. Lose the week. His next customer is already at the bakery.** I’d pitch the birthday through the florist’s eyes. “An AI business development employee for every small business” is a compelling ambition, but your Monday–Friday story asks judges to believe in a different product. Save the fourth bouquet for a separate concept pitch.

### Cited Findings

- The Austin design starts from **existing demand**: a parent shopping for a cake also wants flowers. The bakery supplies the customer channel; a participating florist brings the wrap to the bakery. The buyer can pass. The proposed advantage is shared terms and decisions that a search result cannot supply. [docs/PRODUCT.md:5–18,32–34](../../docs/PRODUCT.md#L5-L34) · [README.md:111–121](../../README.md#L111-L121)
- The project explicitly narrowed from seller prospecting to a buyer and two shops reviewing a proposal. Its scope excludes seller onboarding, automated messages and background campaigns. One browser simulates the roles. [README.md:111–119](../../README.md#L111-L119) · [docs/PRODUCT.md:32–34](../../docs/PRODUCT.md#L32-L34) · [ARCHITECTURE.md:17,33–35](../../ARCHITECTURE.md#L17-L35)
- **Founder scenario, supplied in the assignment, hypothetical:** a busy Austin florist has perishable stock, capacity for 40 bouquets this week, and a Sunday deadline. He gives an agent his economics; it would look for channels, propose a graduation add-on, respond to three expressions of interest and check outcomes. The only source for these assumptions is the private pitch, restated here for the [calculation below](#does-the-fourth-bouquet-change-the-decision). No partner, demand or transaction evidence accompanies it. The project requires fiction and bars shop contact. [AGENTS.md:9](../../AGENTS.md#L9)

### Inferences

- **Best opening:** “A florist’s next customer is looking at a birthday cake.” Show a florist tying a wrap, then the parent’s bakery screen: “Can I pick up flowers here, too?” This makes the owner’s unseen opportunity and the buyer’s inconvenience the same problem. Use Juan as a fictional character, never as a customer testimonial.
- **Why it works:** a particular owner with busy hands, a deadline and a reason to turn down bad business is memorable. Keep the tension of a deal almost working. In Austin, change the **buyer’s cap** and require fresh decisions. In the vision, change the **number sharing a trip**. Each is a whole story. The shared $32 price is a trap: do not splice them together.
- **Where the week breaks:** capacity is not inventory about to spoil; Sunday’s wilted stems cannot silently become next week’s stock. “Nearby” is not demand. A public service listing cannot establish a willing distributor, access to booked families or three replies. A suggested draft cannot generate responses by itself. A Friday check-in precedes the weekend deadline. Five day cards, five verbs, onboarding, two channels of input and two sets of economics bury the one hard decision.
- **Who wins, if it works?** The florist gets a referral without buying an ad; the bakery can round out a birthday without stocking flowers but must receive and hold them; the parent avoids a second stop only if someone else makes the handoff. The bakery needs a reason to absorb that work. Test attach rate, staff minutes, cancellations, first-time buyers and net incremental contribution; don’t announce gains. [docs/PRODUCT.md:20–30](../../docs/PRODUCT.md#L20-L30)

### Gaps

Neither merchant willingness nor incremental demand, savings, profit or reduced spoilage is established. The documented ten-with/ten-without pilot is a proposed test, not results. [docs/PRODUCT.md:28–30](../../docs/PRODUCT.md#L28-L30)

## What can a judge actually see, and what should the founder say?

### Takeaway

**Show the customer channel and one decision; say the ambition and the limits.** At `build/experience` `a646887`, the honest cut is a labeled reference preview. Promote the stronger version only against a working, checked revision. The recorded piece must make sense without a presenter.

### Cited Findings

- The [Tavily challenge and tracks](https://github.com/lakshyaag-tavily/tavily-hackathon-starter/blob/main/IDEAS.md#build-day-challenge-and-tracks) ([public text fetched](https://raw.githubusercontent.com/lakshyaag-tavily/tavily-hackathon-starter/main/IDEAS.md)) ask for a working local solution combining Claude’s latest model and reasoning with Tavily’s real-time web capabilities. Main Street explicitly includes finding customers and competing with bigger players. Stacking two or three skills is advice, not a published scoring weight.
- The [national organizer FAQ and agenda](https://www.claudecommunity.build/) specify a **working project and recorded demo**, top three per city presenting live, **4 p.m. CT** due. The [Austin host page](https://luma.com/claude-s10y) lists **3 p.m.** submissions and 3–5 p.m. demos, subject to confirmation. Treat 3 p.m. Austin time as the planning cutoff pending host confirmation. [README.md:121](../../README.md#L121) · [docs/DEMO.md:19–26](../../docs/DEMO.md#L19-L26)
- **Preview now:** storefront → example → fixed $96 review → switch roles. The logged $90 edit **still showed $96**; request disabled. Parsing is off, approvals and edits have no action. Separate $88, approved and research layouts are fixed examples. [docs/JUAN.md:16–18,112–119](../../docs/JUAN.md#L112-L119) · [src/components/Experience.tsx:71–116](../../src/components/Experience.tsx#L71-L116) · [src/components/preview.ts:154–212](../../src/components/preview.ts#L154-L212) · [docs/SEBASTIAN.md:3–10](../../docs/SEBASTIAN.md#L3-L10)
- **Designed demo:** $100 cap → $64 cake + $32 Garden = $96 before tax. Cap $90 → $64 + $24 Petite = $88; new buyer request and both shop approvals needed. The florist brings it by 10:30 for 11 at the bakery. No discount, batch charge, checkout or reservation. The merchant minima ($60/$28/$22) are gross payout floors, not costs or earnings. [docs/CONTRACT.md:7–16,24–27,40](../../docs/CONTRACT.md#L7-L40) · [docs/PRODUCT.md:13–18,28](../../docs/PRODUCT.md#L13-L28)
- **Planned AI roles:** Claude parses buyer text for confirmation; code checks price, pickup and permissions. Only on a user-requested gap would Tavily Search/Extract plus Claude examine a source restriction. Search cannot approve a substitute. A pickup-only shop could break the one-stop promise. [ARCHITECTURE.md:12–27](../../ARCHITECTURE.md#L12-L27) · [docs/CONTRACT.md:44–47](../../docs/CONTRACT.md#L44-L47)

### Inferences

**Choose one fork.** These are proposed captions and live lines, not assertions of shipped behavior:

1. **Current preview — recommended at this SHA.** 0–7s: “A florist’s next customer is looking at a birthday cake.” 7–15s: show East Austin bakery → “Add flowers from a neighbor.” 15–25s: show the example and two makers, “$64 + $32. One $96 proposal before tax.” 25–36s: show florist’s role, “Flowers to the bakery by 10:30. One pickup at 11.” 36–45s: “Two neighborhood shops. One birthday stop.” Keep **Layout preview · Fictional example · No order placed** legible. Leave the lock visible; no staged clicks or fulfilled pickup. **Say live:** “Our vision is a business development employee for every small shop. We started with one introduction a florist can’t see. This is the interface preview; matching and live research aren’t connected.”
2. **Working Austin demo — preferred once proven.** Same hook. Show the buyer’s confirmed request and $96 pair. “Now she has $90.” Show Garden → Petite, $88 and approvals clearing. “Change the bouquet. Ask both shops again.” Show fresh request and two simulated yeses. **Say live:** “The florist didn’t discount the same bouquet. Both shops decide again because the offer changed.” If this is the sole judging recording and live research works, prioritize that proof over the repeat approvals: keep the $100 cap, remove both bouquets, show $36 remaining and a verified restriction changing the next question. “Pickup here only? Then who gets it to the bakery?” Keep the gap open. Show a source-backed constraint without identifying a real prospect; use labeled synthetic evidence if necessary and disclose the limitation. [docs/DEMO.md:5–15](../../docs/DEMO.md#L5-L15) · [docs/EVALS.md:9–14,27–29](../../docs/EVALS.md#L9-L14)
3. **Future concept only — separate film, no product UI.** Label **Vision · Hypothetical example** throughout. “Juan has flowers through Sunday. Three families are interested. Should he make the trip?” Show **if three buy: $9 each / if four buy: $10 each** after stated costs, then “Ask about pickup. Don’t promise the trip.” **Say live:** “The employee I want to build knows when to tell Juan no.” Omit the real prospect entirely, including name, likeness, page, branding, address and correspondence. No implied outreach, customer replies or dashboard of sales.

Keep “understand, remember, discover, coordinate, adapt” as internal questions, not five caption cards. Replace each with an observable action or cut it. A saved proposal would not prove partner memory; keyboard dictation would not prove voice onboarding; a web result would not prove a network. [docs/DESIGN.md:7–11,19–24](../../docs/DESIGN.md#L7-L24) · [ARCHITECTURE.md:33](../../ARCHITECTURE.md#L33)

### Gaps

No numerical rubric, 45-second mandate, widescreen rule or assurance a promo alone qualifies was found on those public pages. Confirm final host instructions. The local 90-second rehearsal is a plan, not release evidence. A preview alone leaves the working-project and provider proof gap open. [docs/DEMO.md:17–30](../../docs/DEMO.md#L17-L30)

## Does the fourth bouquet change the decision?

### Takeaway

**Four clears Juan’s target, not break-even. Three interested people are zero confirmed orders in this example.** The sharpest moment is the proposed agent refusing to count interest as a sale.

### Cited Findings

- [Founder scenario above](#which-story-should-the-founder-tell), arithmetic independently checked: assume Juan receives the full $32 per bouquet, spends $19 per unit and pays $12 **once for one shared handoff**. For `n > 0` fulfilled units, modeled batch contribution is `13n − 12`; average per bouquet `13 − 12/n`. At `n = 0`, no trip, no unit figure. This is after stated costs only, not net profit. [docs/PRODUCT.md:28](../../docs/PRODUCT.md#L28)

| Units in one batch | Batch contribution | Per bouquet | Meets $10? |
|---:|---:|---:|:---|
| 1 | $1 | $1 | No |
| 2 | $14 | $7 | No |
| 3 | $27 | $9 | No |
| 4 | $40 | $10 | Yes, exactly |
| 5 | $53 | $10.60 | Yes |

- By contrast, the Austin fixture has **one bouquet**, no separate transfer fee and a buyer spending cap. With both offers eligible, $96 and up fits Garden; $88–$95.99 fits Petite; $87.99 blocks. If flowers run out, $100 − $64 leaves $36; after the $90 edit only $26 remains. Never mix those demo branches. [docs/CONTRACT.md:7–15,25–26](../../docs/CONTRACT.md#L7-L26) · [docs/EVALS.md:9–14](../../docs/EVALS.md#L9-L14) · [docs/DEMO.md:11–13](../../docs/DEMO.md#L11-L13)

### Inferences

- `13n − 12 ≥ 10n` requires `n ≥ 4`. This is Juan’s derived **trip threshold**, not a partner-imposed minimum or four units per family. Forty is capacity, not orders or a commitment. Four split over two trips leave $7 each. A $1 omitted cost per unit pushes the minimum to six. If shop pickup truly eliminates the $12 and adds nothing, $13 remains per bouquet; at three, total handoff cost must be ≤$9 to hit target. Confirm changed convenience and terms first.
- For a fictional graduation channel, a willing host would have to offer the option to booked families; the families would choose and order for one shared window. Why would a host do the work? Test whether clients value the convenience enough to cover handling. A lead is a possible channel; permission is not demand; interest is not a committed order; a fulfilled, paid sale requires separate evidence. Friday can report “3 interested · 0 orders · 0 sales” **only as a hypothetical**, not final Sunday results. A fourth expression of interest alone fixes nothing.

### Gaps

- **What changes the recommendation:** For Austin, require a specific integrated SHA and an observed cap change, reset and reapproval (B01–B04), stock gap (B06), verified live parse and a source changing the recommendation (L1–L2), and independent review (L3). Don’t substitute gallery states for an interaction. [docs/EVALS.md:3–14,25–31](../../docs/EVALS.md#L3-L31) · [docs/DEMO.md:19–30](../../docs/DEMO.md#L19-L30)
- For the employee pitch, show a reproducible **fictional** end-to-end run: confirmed owner inputs, permissioned channel, evidenced discovery, actual persistence across a later run, attributable simulated interest versus orders, deterministic recalculation when a fourth drops out, and owner-controlled next step. Prove scheduling separately before claiming autonomy. Only measured, consented pilot data could support claims of new customers, profit or rescued inventory. No private or real lead is needed for a prototype.
