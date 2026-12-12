# BizBop · Production and verification plan for an exact 45.00-second widescreen promo

## Which pipeline fits this project?

### Takeaway

Use a separate, local **HyperFrames HTML/CSS/SVG composition with paused GSAP**, selective Playwright PNGs for evidence, and FFmpeg/ffprobe for finishing and acceptance. Build the motion in code; capture the product only where a viewer needs to see what it actually does. This is a research recommendation, not a tested render.

### Cited Findings

- The app already supplies [Next/React and the font packages](../../package.json#L6-L23), [self-hosted Fraunces optical-size normal/italic and DM Sans](../../src/app/layout.tsx#L4-L8), [paper, plum, green and peach tokens](../../src/app/globals.css#L7-L57), and [original inline cake and bouquet SVGs](../../src/components/shared/illustrations.tsx#L1-L42). The components take [display-ready values](../../src/components/view.ts#L1-L51), not an independent calculation engine. [Design decisions](../../docs/DESIGN.md#L13-L20) · [Font licenses per repo](../../README.md#L94-L102).
- HyperFrames seeks a finite composition at frame number / fps, captures through Chromium and encodes with FFmpeg. Its browser checks include runtime, layout, motion and contrast; it can export MP4 or RGBA PNGs. Browser/font versions can affect pixels across machines; macOS normally uses screenshot capture internally. [Determinism and limits](https://hyperframes.heygen.com/concepts/determinism.md) · [Render guide](https://hyperframes.heygen.com/guides/rendering.md) · [Product workflow](https://hyperframes.heygen.com/guides/product-launch-video.md).
- Remotion is a credible alternative: React renders from `useCurrentFrame()` and `durationInFrames`, with zero-based frames. Its published free license covers individuals and companies up to three people, subject to terms; verify eligibility for the actual producing entity. [Core model](https://www.remotion.dev/docs/the-fundamentals) · [License & pricing](https://www.remotion.dev/docs/license/pricing.md).
- **Local observation, 2026-12-12:** read-only `git status --short --branch` and `git log -4 --oneline` identified `build/experience` at `a646887` before this note. `command -v` / `which -a` resolved Node, npm, FFmpeg, ffprobe and ImageMagick; Chrome resolved by its standard macOS application executable path. No `hyperframes`, `playwright` or `remotion` executable resolved on PATH or in this checkout's `node_modules/.bin`; none is a direct [app dependency](../../package.json). These are lookup results only, not proof of absence from caches or other installations. Local guidance read: [entry](file:///Users/sebb/.agents/skills/hyperframes/SKILL.md), [core](file:///Users/sebb/.agents/skills/hyperframes-core/SKILL.md), [animation](file:///Users/sebb/.agents/skills/hyperframes-animation/SKILL.md), [CLI](file:///Users/sebb/.agents/skills/hyperframes-cli/SKILL.md). Skill availability does not establish CLI readiness.

### Inferences

- For this one-off, most frames are typography, drawings, crops and transitions. HyperFrames reuses these directly, offers browser QA and needs no React application at render time. Choose Remotion instead if a later brief needs many variants driven by tested, pure React components and typed props. It would still need frozen inputs and evidence capture: a rendered component proves appearance, not a successful transaction.
- Later, use the product-launch workflow with a **no public crawl / supplied local assets only** brief. Keep a sibling production workspace outside the Next app and deployment root, with its own locked dependencies, capture harness, immutable originals, derived assets, compositions, mix, review outputs and QA manifest. No new app routes, root scripts, global CSS imports, business logic copies, credentials, external media calls or hosted render needed. Record versions, source SHA, hashes, rights, modifications and shot references; never bundle browser profiles, traces containing private data or the checkout.

### Gaps

- No executable versions, caches, encoders, browser compatibility, disk budget or performance tested. For later, target Node 22.12+ on the app's 22.x line, pin the video CLI/runtime, GSAP, Playwright and its matching Chromium, and check FFmpeg/ffprobe and the renderer's Chrome separately. [App requirements](../../README.md#L56-L74) · [CLI doctor](https://hyperframes.heygen.com/packages/cli.md#doctor) · [Playwright binaries](https://playwright.dev/docs/browsers). No installs, package runners, app/browser runs, captures, renders or tests in this research pass.

## What can the film truthfully show, and how should it be captured?

### Takeaway

At `a646887`, show a **labeled prototype** of the birthday flow. Treat the graduation-referral agent and contribution protection as **proposed concepts**, visibly separate from product footage. If the brief needs working-agent proof, wait for a tested revision.

### Cited Findings

- The main flow supports switching roles, opening a form and filling an example. It always supplies `referenceReview`, `previewNotice` and `previewLock`; parse, request, budget and approval callbacks do nothing. `/preview` explicitly uses fixed samples for pending, ready, gap, loading/error and shop screens. [Experience](../../src/components/Experience.tsx#L62-L116) · [Gallery](../../src/app/preview/page.tsx#L3-L78) · [J3 handoff](../../docs/JUAN.md#L3-L18) · [Engine log](../../docs/SEBASTIAN.md#L3-L10).
- A payout floor is not profit or measured contribution; the planned demo uses fictional shops, no order or reservation and no background campaign. [Product boundaries](../../docs/PRODUCT.md#L24-L34) · [Working agreement](../../AGENTS.md#L5-L9). The [90-second rehearsal](../../docs/DEMO.md#L5-L15) is a script; the [release record](../../docs/DEMO.md#L17-L30) is not evidence the script works.
- Playwright can capture an element or viewport, with device-pixel output. Test videos default to fitting inside 800×800. Disabling screenshot animations can fast-forward finite transitions and fire `transitionend`. [Screenshots](https://playwright.dev/docs/screenshots) · [Screenshot options](https://playwright.dev/docs/api/class-page#page-screenshot) · [Test video](https://playwright.dev/docs/videos).

### Inferences

1. **Assign evidence before designing a shot.** Tag each as recorded app interaction, fixed UI sample, or conceptual illustration. Keep the native preview/sample notice, disabled state and fictional-demo context legible; repeat the disclosure adjacent to any tight crop. Never connect a fake click to an approved card, change amounts inside a plate, animate a success the app didn't emit, or imply an edited transition is measured latency. Use visibly editorial SVG for hypothetical goals, costs or referrals. A code-only, zero-capture version can use authorized SVG and static components exported at build time, labeled illustrative throughout; [React static markup](https://react.dev/reference/react-dom/server/renderToStaticMarkup) is noninteractive.
2. **Freeze a real capture run.** Later build a clean local candidate with the app's documented scripts; serve the production build on loopback only. Use a fresh [browser context](https://playwright.dev/docs/api/class-browser#browser-new-context) per scenario, `en-US`, `America/Chicago`, fixed light scheme, pinned viewport/DPR and [fixed browser date before navigation](https://playwright.dev/docs/clock) matching the [fixture clock](../../docs/CONTRACT.md#L5-L7). Browser time does not set server time; verify rendered dates and use the app's own test inputs where supported. Block service workers and [abort unexpected requests](https://playwright.dev/docs/network); also isolate server egress. Use only fictional inputs. Never target the deployment.
3. **Capture states, not elapsed wall time.** On `/`, drive “Add flowers from a neighbor” → “Use the example” → “View the reference bundle”; assert Preview, $96 before tax and disabled request. Capture the actual florist role separately. Use `/preview` only for explicitly marked fixed layouts, e.g. `data-screen="shop"`. Use [retrying assertions](https://playwright.dev/docs/test-assertions) on headings, role, values and enabled state; wait for fonts, image decoding and steady geometry. Avoid sleeps or network-idle as proof. Hide caret, move hover away; prefer naturally settled frames and reassert after any animation suppression. Fail a shot on mismatch.
4. **Budget source pixels at maximum zoom.** Start with the [tested layouts](../../docs/DESIGN.md#L22-L24): 1280×720 CSS at DPR 3 yields 3840×2160; 390×844 at DPR 3 yields 1170×2532. Capture lossless PNGs at device scale, both contextual and tight. Require crop width × DPR ≥ largest displayed pixel width, likewise height. A 480 CSS-pixel panel at 3× gives 1440 pixels, insufficient for a full-width 1920 push. Recapture at higher DPR or use a smaller placement. Keep original, crop rectangle, CSS viewport, DPR, route, steps, assertion results, UTC capture time, simulated time, SHA, role, case/revision and checksum together.
5. **Upgrade proof only when verified.** On a later integrated SHA, replay one continuous scenario in one context, saving before/after plates and action evidence. Require [B01–B03](../../docs/EVALS.md#L7-L12): $96 proposed → requested → one approval pending → both ready → $90 cap produces $88 **with request and approvals cleared**. For stock loss, [B06](../../docs/EVALS.md#L14) uses $100 and $36 remaining; [the rehearsal](../../docs/DEMO.md#L11-L13) uses $90 and $26. Do not splice the two. Freeze dated, authorized provider evidence only after [L1/L2](../../docs/EVALS.md#L25-L31); label recorded vs simulated, preserve source context, and never equate a lead to a partner. No live call in the render.

### Gaps

- No integrated B/L case or graduation-agent evidence established here. A later pivot needs its own acceptance case, approved cost assumptions and an observable decision that changes with inputs; the birthday fixture cannot validate that story. Recheck the candidate SHA, paths and controls before capture.

## How should motion, captions and music be authored?

### Takeaway

Put every cue on one integer frame sheet. Keep product evidence still during reading; spend the motion budget on vector layers, framing and deliberate transitions. Freeze the soundtrack before final timing.

### Cited Findings

- HyperFrames uses an explicit root duration, one paused timeline per composition registered under its matching ID, runtime-owned clip/media playback and CSS stacking independent of track index. GSAP `seek()` suppresses traversed callbacks by default. [HTML schema](https://hyperframes.heygen.com/reference/html-schema.md) · [GSAP integration](https://hyperframes.heygen.com/guides/gsap-animation.md) · [GSAP seek](https://gsap.com/docs/v3/GSAP/Timeline/seek%28%29/) · [Lint rules](https://hyperframes.heygen.com/reference/lint-rules.md).
- [BBC subtitle guidelines, number of lines and §4.1](https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/) recommend at most two lines for landscape and discuss 160–180 words/minute. [W3C captions](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html) cover speech, speakers and meaningful sounds without obscuring information; [WebVTT](https://www.w3.org/TR/webvtt1/) uses millisecond timestamps. [WCAG contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) gives 4.5:1 for normal text.
- [OfflineAudioContext](https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext/startRendering) renders a scheduled audio graph into an AudioBuffer. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) allows commercial adaptation with credit, license link and change disclosure; other rights may still apply. [YouTube Audio Library](https://support.google.com/youtube/answer/3376882?hl=en) distinguishes attribution requirements and cautions about off-platform use.

### Inferences

- Author at 1920×1080, root duration 45, fps 30. Define half-open frame ranges `[in, out)` and derive seconds from frames, not cumulative decimal durations. Scope scene IDs including SVG masks/gradients. Stack opaque paper background → original SVG/PNG → editorial focus layer → captions/disclosures. Animate inner wrappers with explicit positions and `fromTo` transforms, masks and opacity; let the runtime hide clips. No callback-driven content swaps, wall-clock loops, live iframe, random layout, network or tween-time measurement. Prefer one motivated move then a settled hold. Avoid blur, tilt and textured overlays on readable evidence.
- Bundle local WOFF2 and license notices with explicit `@font-face`; preload required weights, italics and glyphs, verify actual load before measuring. Prefer existing markup and synchronous timeline assembly to avoid version-dependent async registration. Use Fraunces for display, DM Sans medium/semibold for captions, starting at 50–60 px at 1080p, optical line breaks, stable baselines and an opaque plum/paper backing where needed. Use generous margins (~8–10%), ≥4.5:1 across moving backgrounds and slower reading than the BBC reference for prices or simultaneous UI. Check at phone size. Treat animated headlines and accurate captions as separate jobs. Derive open captions and an optional `.en.vtt` from the same reviewed cue sheet; round each absolute boundary once, enforce positive ordered, non-overlapping cues ending by 45.000, and avoid double display.
- **Preferred score:** original synthesized plucks, sustained harmony and subtle transients from offline oscillators/envelopes and seeded noise, no borrowed loops. At 100 BPM a beat is 18 frames; 18 bars of 4/4 take 43.2 s, leaving 54 frames for resolution and decay. Export the buffer separately as stereo 48 kHz PCM WAV; freeze a 45.000 s mix and place it once with a unique media ID, unity gain and explicit duration. Alternative: license a specific composition **and recording** for promotional sync, edits, intended platforms and territories; archive terms, receipt, credits and any Content ID instructions. Duck under any voice, audition mono and leave room for codec peaks.

### Gaps

- No music selected or cleared, narration decision, font render, cue sheet or legibility test yet. Font sizes, tempo, margins and mix targets are proposed house choices, not platform requirements.

## What exactly ships and what blocks delivery?

### Takeaway

Target **`BizBop-45s.mp4` — 1920×1080, 16:9 square pixels, progressive constant 30/1 fps, exactly 1,350 displayed frames and 45.000 seconds**. Prefer direct HyperFrames delivery if it passes; otherwise finish once from lossless frames and the same PCM mix. Keep evidence, rights, editable sources, checksums and QA results in the private handoff.

### Cited Findings

- [YouTube SDR upload recommendations](https://support.google.com/youtube/answer/1722171?hl=en) include front-loaded `moov`, H.264 High, progressive 4:2:0, BT.709, 48 kHz stereo AAC-LC and reference rates of 8 Mb/s for 1080p30 and 384 kb/s stereo. These are hosting guidance, not confirmed event rules. [HyperFrames rendering](https://hyperframes.heygen.com/guides/rendering.md) distinguishes delivery from `looks`, and warns of playback limits for 4:4:4. Its [4K guide](https://hyperframes.heygen.com/guides/4k-rendering.md) limits `--resolution` to matching-aspect MP4, not alpha output; supersampling cannot restore missing raster detail.
- [FFmpeg image2](https://ffmpeg.org/ffmpeg-formats.html#image2-1) defaults to **25 fps**; [MP4 muxing](https://ffmpeg.org/ffmpeg-formats.html) documents `+faststart` and automatic edit-list handling. [Apple AAC priming](https://developer.apple.com/documentation/quicktime-file-format/appendix_g_audio_priming_handling_encoder_delay_in_aac) explains encoder delay and typical 1,024-sample packets. [ffprobe](https://ffmpeg.org/ffprobe.html) supports decoded frame counts and per-frame timestamps.

### Inferences

**Later runbook only; none of these commands ran.** `hyperframes` below means the pinned workspace-local executable on PATH. Check its help against the [CLI reference](https://hyperframes.heygen.com/packages/cli.md) and [local render contract](file:///Users/sebb/.agents/skills/hyperframes-cli/references/preview-render.md). The public CLI lists more frame rates than the local skill; both support 30.

1. Preflight `node --version`, `ffmpeg -version`, `ffprobe -version`, `ffmpeg -encoders`, `ffmpeg -filters`, `hyperframes doctor --json`. Require a healthy payload, not exit status alone; check Chrome, disk, H.264/AAC and required conversion/analysis filters. Record resolved versions. Run `hyperframes lint` during authoring. Before final review use `hyperframes timeline --json`, `hyperframes check --strict --snapshots --json` and `hyperframes snapshot --at 0,1,22.5,44.966667` plus each scene midpoint, move and cut ±1 frame. Require real browser samples, no skipped checks, missing assets, overflow, unresolved warnings or console failures. Compare repeated, backwards and direct seeks. Inspect raster text manually. Run `hyperframes preview --background` for full review, then render after approval.
2. First candidate: `hyperframes render --fps 30 --quality delivery --output BizBop-45s.mp4`. Log capture path, GPU and timing. **Do not assume the preset guarantees the following fields.** Require H.264 High `yuv420p` 8-bit limited-range SDR, BT.709 primaries/transfer/matrix and front-loaded `moov`; AAC-LC 48 kHz stereo, target 256–384 kb/s. If only fast-start is missing, remux by stream copy with `-movflags +faststart` to a new file and recheck.
3. For fine colored UI fringing, color mismatch or insufficient encoder control: `hyperframes render --fps 30 --format png-sequence --output frames`. Require 1,350 contiguous opaque frames; inspect actual numbering. For supersampling this path, author a native 3840×2160 canvas with scaled layout and adequate source pixels. Read with **input** `-framerate 30` and correct start number; downsample once if needed. Convert known full-range sRGB through a tested color-managed transform to limited BT.709 **before** tagging, not a metadata-only relabel. Compare decoded paper, plum and green patches against a managed reference. Use [FFmpeg color filters](https://ffmpeg.org/ffmpeg-filters.html#colorspace) or [zscale if built with zimg](https://ffmpeg.org/ffmpeg-filters.html#zscale); verify input support. Encode once with [libx264](https://ffmpeg.org/ffmpeg-codecs.html#libx264_002c-libx264rgb), CRF 16–18 starting point, High, `yuv420p`, and the 45 s WAV to AAC-LC, `+faststart`. Do not rescue missing frames by forcing output fps, `-shortest` or truncation. [FFmpeg timing options](https://ffmpeg.org/ffmpeg.html).

**Acceptance commands** — review actual values and logs, not just successful exits:

```sh
ffprobe -v error -count_frames -show_streams -show_format -of json BizBop-45s.mp4
ffprobe -v error -select_streams v:0 -show_frames -show_entries frame=best_effort_timestamp_time,duration_time -of csv=p=0 BizBop-45s.mp4
ffmpeg -v error -xerror -i BizBop-45s.mp4 -map 0:v:0 -map 0:a:0 -f null -
ffmpeg -hide_banner -i BizBop-45s.mp4 -vn -af loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json -f null -
ffmpeg -hide_banner -i BizBop-45s.mp4 -vf blackdetect=d=0.03 -af silencedetect=n=-50dB:d=0.5 -f null -
```

- Require one intended video and one audio stream, complete decode, `nb_read_frames=1350` on video, both fps fields 30/1, first displayed PTS 0, every PTS `n/30` within one time-base tick, last frame 1349 at 44.966667 and end 45.000. Verify stream and container presentation durations, no audio extension, no duplicate/drop cadence or tail flash. Master audio is 2,160,000 PCM samples/channel, 1,600 per frame. Check AAC presentation and actual sync rather than packet count; investigate padding, don't blindly strip edit lists to meet a host preference. Check MP4 atom order separately, e.g. `ffprobe -v trace BizBop-45s.mp4` for `moov` preceding `mdat`.
- Inspect **input** loudness stats on the encoded file: proposed −16 ±1 LUFS integrated and ≤−1 dBTP decoded, aiming −1.5 dBTP premaster. Treat black/silence hits as review markers. [Loudnorm](https://ffmpeg.org/ffmpeg-filters.html#loudnorm) · [Blackdetect](https://ffmpeg.org/ffmpeg-filters.html#blackdetect_002c-blackdetect_005fvulkan) · [Silencedetect](https://ffmpeg.org/ffmpeg-filters.html#silencedetect).
- Watch the actual file end to end, with sound and muted, in Chrome and QuickTime/Safari, at phone size and projected if possible. Check first/last frames, seeks, every cut, caption timing, spelling, contrast, seller roles, exact amounts, disclosures, stereo/mono, transient sync and final decay. Have a fresh viewer explain what happened and what was simulated. Recheck any authorized host transcode separately.

### Gaps

- Destination, upload cap, edit-list requirements, available codecs, direct-export metadata, render time, player results and all acceptance gates remain unverified. No media or deliverable was created.
