# BizBop · Austin

**One birthday request. Two neighborhood shops. One pickup.**

A buyer asks an Austin bakery for cake and flowers. BizBop brings a neighboring florist into the sale, checks the buyer's budget against both shops' terms and assembles a proposal they can approve together. A shop can reach another shop's customers without running a new ad campaign.

## Status

The buyer and shop screens run on the shared engine. A buyer can confirm a request, see the $96 pair, request it, and both shops can approve. Lowering the budget to $90 gives the $88 pair and clears the approvals. Setting bouquet stock to zero shows the gap and the remaining allowance. State is saved in one browser and can be reset. Shops, prices and approvals are fictional. Nothing is ordered, reserved or charged.

| Area | State |
|---|---|
| Next.js shell, design tokens, scripts, lockfile | Working. Evidence in [Juan's log](docs/JUAN.md) |
| Engine, fixture, contracts (`src/lib`) | Working. 19 unit tests pass with `npm test` |
| Storefront, request, review, approvals, budget change, stock gap, saved state, reset | Working in the browser for B01–B04 and B06. Other cases not walked yet |
| Claude request parsing (`POST /api/brief`) | Wired. Not yet seen working: the first key tried was rejected by the API for not being scoped to a workspace |
| Tavily research (`POST /api/discover`) | Search and page extraction return real Austin pages. The Claude check of those pages is blocked by the same key problem, so leads show as unverified |
| Florist goal, seller decision card, partner search (`/api/agent`) | Built in the engine lane. Not connected to a screen |
| Sample accounts and business home (`/`, `/buyer`, `/bakery`, `/florist`) | Branch build/accounts. Working in a local browser across tabs. Separation is on screen only, not access control. See [Juan's log](docs/JUAN.md) checkpoint 3 |
| Deployment | https://bizbop.vercel.app on Vercel project `bizbop`. No provider keys are set there, so parsing and research report unavailable on the live site |

## Decisions on build day

Made December 12 with the founder on the devSebb machine. Where a line in [docs/PAIR.md](docs/PAIR.md) says otherwise, this section is newer. PAIR.md is unchanged because it is a shared document that both builders must agree to edit.

1. **Lanes are roles, not people.** The experience lane (log [docs/JUAN.md](docs/JUAN.md)) is run by a Claude Code session on the devSebb machine. The engine lane (log [docs/SEBASTIAN.md](docs/SEBASTIAN.md)) is run by the other builder. The files each lane owns are unchanged.
2. **One remote.** Both lanes publish to `origin`, which is devSebb/bizbop. The j-ber fork is not used for the build.
3. **Start from `main`.** `main` holds the shell (#4) and the preview screens (#5). The engine lane branches `build/engine` from current `main`. PAIR.md's step of merging a shell SHA is no longer needed.
4. **Both lanes build at the same time.** The engine lane writes only `src/lib`, `src/server`, `src/app/api`, `tests`, `ARCHITECTURE.md`, `docs/CONTRACT.md`, `docs/EVALS.md` and `docs/SEBASTIAN.md`. The experience lane writes the rest of what it owns. Only the experience lane edits `package.json` and the lockfile. Every dependency the engine needs is already installed.
5. **Integration goes one way.** The engine lane pushes `build/engine` and records each tested SHA in docs/SEBASTIAN.md. The experience lane merges that SHA into `build/experience`. The engine lane does not merge the UI branch back.
6. **Contract before logic.** The engine lane first answers the eight questions at the end of docs/JUAN.md inside docs/CONTRACT.md, then publishes the types, fixture and function signatures as its first SHA. The screens are wired against that SHA.
7. **Screens hold no business rules.** Components take display-ready text (`src/components/view.ts`). Prices, totals, eligibility, statuses and approvals come only from the engine.
8. **Deployment.** Vercel project `bizbop` at https://bizbop.vercel.app, deployed by hand with `vercel deploy --prod` from the experience lane. It is not connected to Git. Provider keys go into Vercel only with the founder's approval.
9. **Product images.** The cake and two bouquets use original AI-generated images stored in `public/products`. They depict the fictional demo offers, not real shop inventory. See [docs/DESIGN.md](docs/DESIGN.md).

## Engine lane: start here

After `main` includes #5:

```sh
git switch main
git pull origin main
git switch -c build/engine
npm ci
```

Then paste this into Claude Code:

> Read AGENTS.md, README.md (follow "Decisions on build day" where it differs from PAIR.md), docs/PRODUCT.md, docs/PAIR.md, docs/CONTRACT.md, ARCHITECTURE.md, docs/EVALS.md and docs/SEBASTIAN.md. Then read "Contract questions for Sebastian" at the end of docs/JUAN.md. You are the engine lane on branch build/engine, already created from main. Write only in src/lib, src/server, src/app/api, tests, ARCHITECTURE.md, docs/CONTRACT.md, docs/EVALS.md and docs/SEBASTIAN.md. Never edit package.json, the lockfile, src/components or src/app outside src/app/api. Everything you need is installed. Work in this order. After each step run npm test and npm run typecheck, commit, run `git push -u origin build/engine` and record the tested SHA in docs/SEBASTIAN.md.
>
> 1. S1. In docs/CONTRACT.md accept, change or reject each of the eight contract questions in one line each. Publish src/lib/contracts.ts with the Zod records and exported types, src/lib/fixtures.ts with makeDemo and sampleBrief, and the typed signatures of plan and transition in src/lib/bundle.ts. Push. The screens are waiting on this SHA.
> 2. S2. Implement plan and transition, including updateOffer. Add Vitest cases B01 to B04 and B06 in tests, because the demo needs the $96 pair, both approvals, the $90 change to $88 and the stock gap with its allowance. Push the tested SHA.
> 3. S4. Add POST /api/brief with Claude and push. Then add POST /api/discover with Tavily Search and Extract plus Claude and push. Offline tests only, no live provider calls in tests or builds. Missing keys must return the 503 shape from the contract.
> 4. S3. Add the remaining rules: B05, B07 to B11 and B15, then B12 to B14. Push.
>
> About one hour remains, so push small and often. Keep every checkbox open until its test passes. If time runs out, stop after the last passing step and write down what is still open.

## Run it

Needs Node 22.12 or newer and npm. The target runtime is Node 22 (`.nvmrc`). The shell was verified from a clean clone on Node 26.8.1 with npm 11.19.0. Typecheck and build also pass on Node 22.24.0, run with `npx -p node@22` against the same install.

```sh
npm ci
cp .env.example .env.local   # skip if .env.local already exists
npm run dev                  # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build. Makes no provider calls |
| `npm run start` | Serves the production build |
| `npm run typecheck` | `next typegen && tsc --noEmit` |
| `npm test` | `vitest run` over `tests/**/*.test.ts`. An empty suite fails on purpose |

Import from `src` with the `@/` alias, for example `@/lib/bundle`. The alias is set in `tsconfig.json` and `vitest.config.mts`.

## Environment

The page builds and renders with no credentials. Only the future API routes need them.

| Variable | Used by |
|---|---|
| `ANTHROPIC_API_KEY` | `POST /api/brief`, `POST /api/discover` |
| `ANTHROPIC_MODEL` | Both routes |
| `TAVILY_API_KEY` | `POST /api/discover` |

- Type values into `.env.local` yourself in an editor. Never paste a key into chat, a shell command, a log or a commit.
- `.env.local` is ignored by Git. Each builder keeps their own. `.env.example` stays blank.
- All three are server-side only. Never add a `NEXT_PUBLIC_` prefix.
- A set variable does not prove the provider works. Record live checks in the lane logs.
- Vercel variables are separate and need human authorization.

## Where things live

| Path | Owner | Contents |
|---|---|---|
| `package.json`, lockfile, root config, `src/app` (except `api`), `src/components`, `public` | Juan | Shell, screens, styles |
| `src/lib`, `src/server`, `src/app/api`, `tests` | Sebastian | Contracts, fixtures, engine, routes, tests |
| `src/app/globals.css` | Juan | Design tokens. Components use the semantic `--color-*`, `--space-*` and `--text-*` variables |

Fonts are self-hosted from `@fontsource-variable/fraunces` and `@fontsource-variable/dm-sans` (OFL-1.1), so a build never fetches fonts.

This is Next.js 16.5, which differs from older versions. Version-matched docs ship in `node_modules/next/dist/docs/`. Read the relevant guide there before writing Next.js code. `next.config.ts` sets `agentRules: false` so `next dev` leaves the shared `AGENTS.md` alone.

## Start here

1. Read [the product decision](docs/PRODUCT.md) and [90-second demo](docs/DEMO.md). The reference bundle is $96. At a $90 cap it becomes $88 with a smaller bouquet, pending fresh approval.
2. Open [the two-machine setup and Claude Code prompts](docs/PAIR.md). Confirm both builders are on the same commit. Juan owns the experience and integration. Sebastian owns the matching logic and APIs.
3. Use [the contract](docs/CONTRACT.md) for shared behavior, [architecture](ARCHITECTURE.md) for implementation, [design](docs/DESIGN.md) for the screens and [acceptance cases](docs/EVALS.md) for proof.
4. Update [Juan's log](docs/JUAN.md) or [Sebastian's log](docs/SEBASTIAN.md) after each task. Put integrated release evidence in [the demo record](docs/DEMO.md).

## What changed from the earlier plan

| Previous plan | Austin build |
|---|---|
| A florist researches venues | A bakery brings a florist into an existing birthday inquiry |
| One seller drafts a quote | A buyer and two shops review the same version of a bundle |
| A venue rule changes a reply | Availability, budget and minimum payouts change the offer |
| Generic lead discovery | Tavily researches a missing local item and Claude explains whether a lead fits |
| Broad automation roadmap | Save one proposal and its decisions in one browser |

The [Main Street challenge](https://github.com/lakshyaag-tavily/tavily-hackathon-starter/blob/main/IDEAS.md#build-day-challenge-and-tracks) fits finding customers through local partnerships. The [Austin host schedule](https://luma.com/claude-s10y) lists 11:20 am to 3 pm CT on December 12, 2026. Confirm any host changes.
