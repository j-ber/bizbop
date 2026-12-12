# Two machines, one bundle

## Start on the same plan

Use separate clones of https://github.com/devSebb/bizbop.git with origin pointing to that repository. In each clone check git status and git remote -v. Keep existing changes safe. Choose **one** starting method together.

**While the [Austin plan](https://github.com/j-ber/bizbop/tree/plan/austin-bundles) is under review**, both builders run these commands before switching to their own branch.

```sh
git fetch https://github.com/j-ber/bizbop.git refs/heads/plan/austin-bundles
git switch --detach FETCH_HEAD
git rev-parse HEAD
```

**After the plan merges**, both builders start from the same updated main instead.

```sh
git fetch origin main
git switch --detach origin/main
git rev-parse HEAD
```

Compare the full SHA on both screens. Confirm README starts with “BizBop · Austin”. Agree on the base once. Avoid switching bases mid-build. If the plan is squash-merged later, use the agreed base for integration and review the final diff against main before opening the implementation PR.

## Ownership

| Machine | Branch and log | Sole writer |
|---|---|---|
| Juan | build/experience · [Juan](JUAN.md) | Root config, package files, lockfile, src/app except api, src/components, styles, public, README, docs/DESIGN.md, docs/DEMO.md and docs/JUAN.md |
| Sebastian | build/engine · [Sebastian](SEBASTIAN.md) | src/lib, src/server, src/app/api, tests, ARCHITECTURE.md, docs/CONTRACT.md, docs/EVALS.md and docs/SEBASTIAN.md |

Keep PRODUCT, PAIR, AGENTS and CLAUDE stable during implementation. For a shared change, agree on field, reason and affected cases first. Sebastian updates the contract and tells Juan which SHA to consume.

Juan runs `git switch -c build/experience`. His upstream access was read-only when planning. Use `git remote add fork https://github.com/j-ber/bizbop.git` once if absent. Publish with `git push -u fork build/experience`. Sebastian runs `git switch -c build/engine` and publishes with `git push -u origin build/engine` if he has write access, otherwise use his fork and give Juan its URL. Resume existing branches with git switch instead of recreating them.

## Integration order

1. Juan publishes one in-place runnable shell before starting UI changes. Share its full SHA. Sebastian starts types and fixtures immediately, commits them and then runs `git fetch https://github.com/j-ber/bizbop.git build/experience`. Merge the **shared shell SHA** into build/engine using `git merge --no-edit <shell-sha>` after replacing the placeholder. Install from Juan's lockfile.
2. Sebastian publishes the fixture, type exports and engine SHA after B01–B04 pass. Juan uses the written contract for a temporary visual preview until then. Keep all business logic in Sebastian's module.
3. Juan integrates from his clean branch with `git fetch origin build/engine` and `git merge --no-edit <tested-engine-sha>` using the shared SHA. If Sebastian uses a fork, replace origin in the fetch with its URL. Repeat for the tested API checkpoint. Only merge known commits. Sebastian does not pull Juan's ongoing UI branch back into the engine.
4. Juan pushes the integrated candidate to his fork. Sebastian fetches that branch and inspects the candidate SHA in a clean checkout. Report any counterexample to Juan and fix only owned files. Juan prepares one implementation PR into devSebb/bizbop main once the plan is accepted. Include tested SHA, cases, screenshots, live evidence and gaps. No separate duplicate engine PR is needed.

## Time budget

D is the confirmed submission deadline. [Austin](https://luma.com/claude-s10y) lists 11:20 am to 3 pm CT. Use actual remaining time.

| Checkpoint | Juan | Sebastian |
|---|---|---|
| First 15 minutes | Publish shell and lockfile | Confirm model and Tavily access. Share record names and fixture |
| D−155 | Storefront, buyer form and visual preview | Pure matching and revisions, B01–B04. Publish engine SHA |
| D−110 | Integrate actual pair, seller approvals and reload | Remaining rules, Claude parse and Tavily discovery |
| D−70 | Integrate live routes, budget change and failure states | Provider cases and tested API SHA |
| D−45 | Freeze features, check clean install and screenshots | Run offline cases and review remaining failures |
| D−30 | Verify approved deployment and rehearse | Independent review at the candidate SHA |
| D−15 | Human submission and receipt | Verify URL and submitted revision |

**If about two hours remain**, use this shorter plan immediately. Spend 10 minutes on shell and shared types, 25 on the buyer and matching engine in parallel, 30 on shop decisions and provider paths, then 10 integrating. Freeze at D−45 and follow the final three rows above. Drop decorative work and extra browsing. Keep one buyer preset with editable budget, two shop decisions, the cheaper alternative, loss of stock and the live provider paths. Disclose missing checks. Do not spend the release window on new features.

## Paste into Juan's Claude Code session

> Read AGENTS.md and docs/PAIR.md, then their referenced files. Take Juan's build/experience lane. Check the shared base and status. Start J1. Publish the shell SHA before building the Austin bakery storefront. Show one buyer request, two sellers, one pickup, the $96 to $88 change and fresh approvals. Integrate Sebastian's tested engine and live routes. Use the single-browser demo roles. Update docs/JUAN.md after each task and docs/DEMO.md at release. Keep unverified cases open.

## Paste into Sebastian's Claude Code session

> Read AGENTS.md and docs/PAIR.md, then their referenced files. Take Sebastian's build/engine lane. Check the shared base and status. Start S1 in parallel with Juan. Own the exact fixture, types and pure exports in docs/CONTRACT.md. Merge Juan's shell checkpoint once. Publish the tested B01–B04 engine early, then the remaining cases, Claude buyer parser and Tavily evidence path for a missing partner. Update docs/SEBASTIAN.md as you go. Share tested SHAs. Independently challenge the integrated demo and report findings.

Every handoff includes branch, tested SHA, command or browser steps, passing and failing IDs, scope changes and next action. Both builders keep their own log up to date.
