# M1 actual verification — PARTIAL / integration blocked

## Exact identities

- Baseline/default `master`: `15691f275c45f94f601922e9d44e7a72dfd125f8`.
- Tested code: [`14c3315bb04c3f62eaf1f54208a22a1910a3e2cd`](https://github.com/jayprophit/IDE-Workspace/commit/14c3315bb04c3f62eaf1f54208a22a1910a3e2cd).
- Tested root tree: `0cb8941f1225a33d1c5f059df793d3448171ea27`; app tree: `dc1eb56f9f2af5d557ebfe498b2982c12f2d0fa9`.
- Hosted run: [50052608818, attempt 1](https://github.com/jayprophit/IDE-Workspace/actions/runs/50052608818), overall **failure**.
- Bridge fixture, read-only: `jayprophit/Agent-Bridge@fda42f3f52115df1c8080ecaa84c005ee904af14`.

| Gate | Actual outcome |
|---|---|
| Supplied ZIP | All six files read; originals retained with SHA-256 provenance |
| Original frontend/integration/dependency/shared-state source preservation | Byte-verified; no existing test body or assertion changed |
| Hosted typecheck + Vite build | PASS |
| Hosted Vitest | **547 PASS / 0 FAIL / 0 pending, 33 files**: original 475 + 72 added cases |
| Supplied eight-case M0 reference | Node test step completed successfully; archived prototype is not the active adapter |
| Real hosted Chromium | **54 PASS / 0 FAIL**, Chrome 158.0.8127.88 / Node v24.22.3 |
| Browser sizes | 360/390/768/1024; 1440 desktop smoke; 480px short-viewport simulation |
| Real pinned Bridge integration | **42 PASS / 6 FAIL / 0 errors / 0 SKIP**, 48 tests, CPython 3.12.16 |
| iPad-local Node/build/Vitest/Bridge/Chromium | **NOT RUN** — no Node/npm/native subprocesses; Crabbox not configured |
| Physical Android/iPadOS, soft keyboards, native accessibility, native binaries | **NOT RUN** |
| Mobile execution / authenticated pairing / native Git / Working Copy / model inference | **NOT IMPLEMENTED** |
| Independent review / merge / deployment / release | **NOT DONE / NOT AUTHORIZED** |

Both jobs' annotations and the failing Bridge log were inspected. Node20-targeted pinned actions emitted a deprecation warning and were forced by GitHub to Node24; this was not the test failure. No local execution is inferred from a hosted result.

The real browser drove the production build; all Bridge responses in that harness were explicitly intercepted fixtures. It checked layout/touch geometry, client file/Git binding, editor visibility, short-viewport navigation, read-only session inspection, disabled terminal execution and absence of fatal browser errors/mobile mutation attempts. It did **not** test a real mobile device or authenticated execution host. The 390px screenshot is fixture-only evidence, not an installed iPad app screenshot.

## Six actual failures — not hidden or weakened

1. Approved vertical-slice write did not produce expected file readback.
2. Approval-effect test could not establish the expected first write.
3. Expanded workflow sanity command returned `exit_code:null`, `ok:false`.
4. Stale-approval test's expected first correction was absent.
5. Repeat workflow reported `SUCCEEDED` with `effect_achieved:false` rather than the expected file effect.
6. ASK scenario's expected file was absent after approval and a SUCCEEDED outcome.

Exact test identities and bounded observations are in `M1_CI_EVIDENCE.json`, without raw logs, generated build/dependency trees, credentials or personal paths. The existing integration tree is unchanged (`65454c006de82e92b9977ceb536c8800d956ebf3`); the Bridge fixture was not modified. **Root cause is not established.** These results require a separate runtime/configuration/environment investigation, not an assertion that the mobile UI caused or fixed a Bridge vulnerability.

No retry-to-green, platform switch, skip, approval bypass, relaxed readback or upstream source fix was applied. M1's frontend slice is tested, but the full milestone is **not accepted/green** while this gate fails. Mobile execution remains disabled.

## Durable evidence and backup

- Machine-readable actual counts, browser checks, failures and artifact digests: `M1_CI_EVIDENCE.json`.
- Source/capability scope: `M1_IMPLEMENTATION.md`, `MOBILE_AGENT_CAPABILITIES.json`.
- Source input hashes: `SOURCE_MANIFEST.json`; original M0 manifest: `M0_CAPABILITIES.json`.
- Changed-file SHA-256/Git blob hashes: `M1_HASHES.json` (excludes itself).
- Hosted UI artifact: [17114009395](https://github.com/jayprophit/IDE-Workspace/actions/runs/50052608818/artifacts/17114009395), archive SHA-256 `ee03e2ee0479123efb338fcf53e02c7f6418e0f7a14d20845eb4ce6fbf71c8fe`.
- Hosted Bridge summary artifact: [17114353930](https://github.com/jayprophit/IDE-Workspace/actions/runs/50052608818/artifacts/17114353930), archive SHA-256 `06e0c26984cbfb460c284bac8dd8952aa9224841ec60c17c800f00243c104914`.
- Artifacts currently expire 2026-12-31; sanitized textual proof is committed on the feature branch. No raw logs are backed up in Git.

A later documentation-only evidence commit may use `[skip ci]` to avoid rerunning the unchanged failed integration solely to publish its results. Its app/workflow/integration blobs must equal the exact tested revision; it is **not** a new passing execution, nor does skipping a docs run repair the existing failure. Default branch and all unrelated history remain unchanged.

## Smallest next approvals

- First, authorize a separate diagnosis of the six Bridge effect/approval/command failures with the same assertions and pinned fixture, preserving this failed evidence. Do not enable mobile execution as a workaround.
- M2 Android: an isolated optional Termux/native adapter permission/lifecycle proof on an actual handset, including denial, scoped approved harmless command, bounded output/cancel and non-Termux fallback.
- M3 iPad: a physical Files import → edit → explicit export round trip, then documented user-mediated Working Copy handoff. No generic shell or background-agent claim.
- Authenticated remote pairing and host-enforced single-use approvals remain M4 prerequisites, not M1 functionality.
