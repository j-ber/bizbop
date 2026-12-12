# Sebastian · matching and live research

Current — S4 and seller actions. Juan is taking the engine lane and Sebastián owns experience. TypeScript compiled at 200c9dc for contracts, fixtures, plan, transition, discoveryFor and offersFor. Main through PR 6 integrated at c01c917. See CONTRACT.md for all eight answers. B01–B15 and L1–L3 remain open. The upstream account has read access only, so use the j-ber/build/engine fork branch for integration.

- [ ] S1 Confirm shared SHA and provider access. Publish contract types, fixture and signatures. Incorporate the shell SHA and verify npm ci.
- [ ] S2 Implement plan and transition. Run B01–B04. Share tested engine SHA and exact imports with Juan.
- [ ] S3 Add floors, exclusions, fulfillment, notice, input validation and expiry. Test B05–B11 and B15 where pure. Hand browser-only cases to Juan.
- [ ] S4 Implement /api/brief and /api/discover with live calls behind server boundaries. Test B12–B14 with Juan and offline responses. Publish API SHA and rerun steps.
- [ ] S5 Verify L1 and L2 with Juan, including a failed research path. Record actual live results or blockers. Run the offline suite.
- [ ] S6 Review the exact integrated candidate independently for L3. Attempt an unplanned invalid approval. Report steps and evidence without changing Juan's files. Verify the final demo URL.

| Time CT | Task and tested SHA | Expected case | Rerun and actual evidence | Blocker or next handoff |
|---|---|---|---|---|
| Dec 12, 2:05 pm CT | S1–S4 · f0239d2 | Compile core and API routes with merged UI through PR 6 | TypeScript 7.0.2, tsc --noEmit --incremental false, exit 0. First engine commit 200c9dc compiled before the UI merge. Full install hit ENOSPC. Used npm ci --omit=optional --ignore-scripts and an isolated TypeScript 7.0.2 binary | [Draft PR 7](https://github.com/devSebb/bizbop/pull/7) for the UI adapter. No provider, browser, runtime or deployment evidence |
| Dec 12, 2:07 pm CT | Agent memory · 79a50c8 | Compile dismissal, stale response and reset handlers | Same TypeScript command, exit 0. Read the seller section in CONTRACT.md for integration | All runtime cases open. No tests added or run in this session. Use the existing UI lane for integration |

## Handoff to the experience lane

Fetch the fork branch because the upstream repository reports no push access. Use the immutable code checkpoint below, or a later reviewed checkpoint from the same PR.

```sh
git fetch https://github.com/j-ber/bizbop.git build/engine
git merge --no-edit 79a50c8
```

The UI lane owns the adapter and release. Put the private decision card on the florist screen. Start with the $96 to $88 change. Raise the seller minimum to $11 to see two conditional recovery options. With no request, use the partner search. The engine only runs on app events. No automatic background monitoring is claimed.
