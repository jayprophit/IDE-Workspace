# Aetherius Mobile Agent — architecture and execution contract (proposal v0.1)

> Status: **PROPOSED / REQUIREMENTS BACKED UP**, not implemented or device-tested.
> Owner ecosystem: `jayprophit/IDE-Workspace` (mobile UI), `jayprophit/Genesis` (native agent), `jayprophit/Agent-Bridge` (policy/execution), `jayprophit/Aetherius-OS` (registry and governance). These are independent repositories; no ownership or license changes are implied.
> Source date: 2026-12-17. No third-party code or branded assets are copied.

## 1. Purpose and non-goals

Provide a first-party **Aetherius Mobile Agent** for Android and iPhone/iPad, designed to work on a phone without needing a desktop, while also providing secure remote access to trusted development workers. The existing Aetherius IDE and Genesis remain the source of truth; mobile is an additional interface and execution adapter, not a new competing model, IDE or policy engine.

- **Phone-local mode**: edit/import projects, inspect diffs, manage Git through platform adapters, run permitted locally supported tasks, view evidence, and perform on-device inference only when a validated runtime/model is available.
- **Remote-worker mode**: explicitly pair with the owner's already-running trusted agent/Bridge runtime through authenticated, encrypted channels; permissions are re-evaluated on the execution host. Remote execution is optional, not a hidden prerequisite.
- **Offline mode**: browse/edit cached authorized workspace files, queue drafts/changes locally, inspect saved results, and report provider/runtime unavailable honestly. No synthetic agent completion or fake successful commands.
- **Cross-platform continuity**: use one versioned command/event contract and one project/session ID across UI surfaces; keep keys and local runtime state per device. Do not require Termux for iOS or for reading/editing on Android.
- **Non-goals in v0.1**: replace Android/iOS OS security, grant unrestricted shell access, deploy a remotely exposed unauthenticated Genesis HTTP server, clone competitors' proprietary code, auto-approve risky commands, claim a production model checkpoint, or merge Genesis security PR #2.

## 2. Reference research and clean-room rule

Observed reference mechanisms, with provenance:

| Reference | Confirmed observations relevant to design | Reference URL |
| --- | --- | --- |
| Hermes official mobile | Mobile UI connects to an existing gateway; sessions/memory/skills/routines are shared; phone pairing and push connector exist. | https://hermesagent.com/docs/user-guide/mobile |
| Hermes Android Termux | Android aarch64 Termux packaging and CLI/TUI route exist but documentation explicitly says the Termux package is currently unreliable. Background Android processes may be terminated. | https://hermesagent.com/docs/getting-started/termux |
| OpenCode official mobile | iOS/Android remote client can steer a computer-hosted session, supports voice/session resume and temporary QR/link pairing. It is not inherently a locally executing phone agent. | https://opencode.ai/mobile |
| REA | Evidence-first inspection/trace via CLI/MCP, inspect function/behavior and report proof/limits, then implement a distinct compatible feature. | https://github.com/retheree007/reverse-engine-anything |
| Craft Anything | Study → Build → Check → Ready; capture observable behavior, implement independently, compare outputs at varied screen widths, preserve investigation/check evidence. Early-alpha limitations must be respected. | https://github.com/storytold/craft-anything |
| Termux official | Android terminal runtime; third-party command invocation requires explicit `RUN_COMMAND` permission and associated platform controls. | https://github.com/termux/termux-app/wiki/RUN_COMMAND-Intent |
| Existing owner's REA template | Reuses evidence-driven Plan → Design → Build → Check → Recheck loop and immutable requests in the project matrix. | https://github.com/jayprophit/hive-mind-rea-template |

Study documented public behavior and permitted open-source code according to each project's license. Produce independent designs, code and tests; never copy logos/UI assets, passwords, proprietary binaries, account data, bypasses, or copyrighted text. Record source, date, license, observation, inference and reproducibility separately.

## 3. Proposed architecture

```text
Android (Kotlin/Compose) / iOS-iPadOS (SwiftUI) / responsive IDE-PWA
                          |
      session + workspace + approval + evidence client
                          |
       Versioned Mobile-Agent Protocol (typed contracts)
                          |
        Authenticated Execution & Capability Router
                /                      \
    Device-local worker           Paired remote worker
   Android: app sandbox          Existing Agent Bridge
   optional Termux adapter       + host policy / Genesis
   iOS: app/files sandbox        (no public naked HTTP)
                \                      /
                 Genesis agent + tool policy
                   + Git/project adapters
                     + evidence ledger
```

`IDE-Workspace` already offers `createTerminalSession`, `execTerminal`, workspace read/write/search, Git functions and responsive viewport behavior via its Bridge API. **Reuse and extend those codepaths** where contracts permit; do not silently bypass the Bridge to invoke unapproved shell commands. Preserve existing LIVE-versus-DESIGN truth labels and desktop layouts.

`Genesis` Phase 3H PR #2 is still in draft; known parser/calculator/approval/error/workspace issues remain. Do not wire untrusted mobile terminal operations to current unguarded endpoints. No mobile invocation of `aetherius_bridge.py` with the inherited asserted `owner_authorized=True` pathway. Implement a host-validated authorization contract first.

## 4. Backend capability contract

Every execution adapter must expose `getCapabilities()` and return platform, transport, execution location, feature IDs, supported tool schemas, scope, and evidence status. Unsupported actions must produce `unsupported` with a reason, not a fake success.

- `mobile.local.android-app`: sandboxed file editing, project import, safe subprocesses limited to app-owned executables; features reflect actual Android build/runtime.
- `mobile.local.termux`: **optional explicit opt-in** adapter via official `RUN_COMMAND` integration (or reviewed Termux-hosted localhost transport), only after Android permission and user approval. No `curl | bash`, blanket permission grants or arbitrary Termux file access in onboarding. Termux process lifetime is not guaranteed.
- `mobile.local.ios`: Files/document-provider access and app-sandbox work, controlled through the app; optional Working Copy/a-Shell/iSH/Pyto interoperability through documented APIs/deep links/user actions. No claim of spawning a generic system shell or persistent unrestricted background agent.
- `mobile.remote.bridge`: encrypted paired connection to user-chosen host, scoped execution identity, request digest, time-limited single-use approval, progress events, revocation. Never directly expose current unauthenticated Genesis HTTP server.
- `mobile.offline`: local drafts, evidence viewer, cached project manifests and auditable sync queue. No local model inference claim until the model is actually available and tested.

A proposed typed request should carry `schema_version`, `request_id`, `project_id`, `session_id`, `principal_id`, `device_id`, `execution_location`, `capability_id`, `arguments`, `workspace_scope`, `approval_ref`, `deadline_ms`, `max_output_bytes` and `trace_id`; never allow the model to assign trusted principal/approval fields. A typed result should carry `status` (`completed|failed|denied|blocked|canceled`), `exit_code?`, bounded stdout/stderr, errors with redacted public messages, `events`, `artifact_hashes` and `evidence_provenance`. Unknown schema versions and capabilities fail closed.

Persist session/event state locally in SQLite (native clients) or an appropriate scoped browser store (web only) with secrets in Android Keystore / iOS Keychain, not in public Git commits or browser localStorage. Keys must be revocable and per-device. Treat UI acknowledgement and host execution approval as distinct operations.

## 5. Feature inventory and priorities

| ID | Feature | MVP priority | Initial status |
| --- | --- | --- | --- |
| MBL-001 | Mobile-first sessions/chat with resume and truthful live/queued/offline status | P0 | PROPOSED |
| MBL-002 | Project explorer, file viewer/editor, diff and patch approval | P0 | PROPOSED; inspect reusable IDE APIs |
| MBL-003 | Capability negotiation and device/host diagnostics | P0 | PROPOSED |
| MBL-004 | Local/remote/offline execution routing with explicit user choice | P0 | PROPOSED |
| MBL-005 | Safe terminal/task console with command preview, cancellation, bounded output | P0 | PROPOSED; existing IDE terminal interface is reusable |
| MBL-006 | GitHub/Working Copy-compatible branch, stage, commit, push, PR workflow | P0 | PROPOSED; existing IDE Git operations reusable |
| MBL-007 | Approval inbox (per-command scope, expiry, digest, irreversible-action confirmation) | P0 | PROPOSED; host policy required |
| MBL-008 | Evidence-backed Study → Build → Check → Ready workspace | P0 | PROPOSED |
| MBL-009 | Android optional Termux worker and lifecycle/permission doctor | P1 | PROPOSED |
| MBL-010 | iOS/iPadOS provider adapters / a-Shell / Working Copy handoff | P1 | PROPOSED |
| MBL-011 | Authenticated QR pairing, expiration, revocation, E2E-protected transport | P1 | PROPOSED; security prerequisite for remote mode |
| MBL-012 | BYOK provider router, quota/error diagnostics, verified local-model selector | P1 | PROPOSED |
| MBL-013 | Multi-agent delegation, status, cost/token budget, checkpoints | P1 | PROPOSED; no unattended execution before hardened authorization |
| MBL-014 | Notifications and resumable task events, battery-aware scheduling | P1 | PROPOSED |
| MBL-015 | REA evidence intake / public behavior mapping / source+license metadata | P1 | PROPOSED |
| MBL-016 | Voice dictation, camera/photo attachment, accessibility | P2 | PROPOSED; platform permissions needed |
| MBL-017 | On-device model inference and hardware profiling | P2 | PROPOSED; model/format/device validated separately |
| MBL-018 | Local-only project search/memory with optional encrypted sync | P2 | PROPOSED |
| MBL-019 | Home-screen quick actions, widgets, share sheet | P2 | PROPOSED |
| MBL-020 | Nostr as optional message transport only, never authorization authority | P3 | PROPOSED |

## 6. REA/Craft-style workflow built into the product

**Observe** → **Evidence** → **Abstract** → **Specify** → **Build** → **Test** → **Compare** → **Review** → **Integrate**.

Each feature dossier must include `feature_id`, target/version, sources and license, permitted evidence artifacts, observed behavior, hypotheses versus verified facts, independent implementation notes, tests, security risks, measured results, open gaps, and approvals. Each iteration is reproducible, linked to a commit and marks `PROPOSED`, `IMPLEMENTED`, `TESTED`, or `INDEPENDENTLY VERIFIED` independently.

Different from mere screenshot cloning: functional event and API behaviors are checked, not just visual similarity. UI reference screenshots belong to research evidence and do not authorize copying protected assets or source. Never install or run third-party binary analysis tools on mobile implicitly.

## 7. Safety and privacy gates

1. **Default deny execution.** Local filesystem operations use explicit scoped roots; remote requests carry a host-issued principal, scoped capability and single-use approval. No assertion like `owner_authorized=True` from a model or adapter.
2. **Never public-open current Genesis HTTP** (no auth, wildcard CORS in reviewed source). Use a separately reviewed authenticated gateway and bind local services to loopback.
3. **Security blockers.** Phase 3H confirmed CI evidence gap, parser/calculator serialization, approval mutation, error-path leaks and hardlink limitations. Resolve relevant ones before exposing untrusted mobile requests. Native code execution remains privileged and requires genuine process/OS isolation where appropriate.
4. **No secrets in Git**; Android Keystore and iOS Keychain. Fine-grained device and file permissions, no silent clipboard/mic/camera/location access; respect minor-user restrictions from Aetherius OS policies.
5. **Measured budgets**: max command execution, CPU/time/memory where enforceable, bytes, recursion, file change count, user spend/token budget and remote cost. Quota 402/403/429/5xx errors surfaced with retry guidance; never silently swap to a paid model.
6. **Trusted updates only**: pinned revisions and release checksums; never blindly execute downloaded install scripts. No background execution promise on iOS; Android may kill Termux processes.
7. **No silent state drift**: hash file versions before applying patches; validate conflicts, preview diff, back up, require explicit irreversible-action approval, and commit/push on development branches after testing.

## 8. Delivery sequence and acceptance gates

**M0 — Inventory/spec:** This document plus feature registry, no runtime implementation claims. Compare real IDE/Bridge APIs and reusable tests; inspect Aetherius-OS capability/manifest registry; link READMEs and phase ownership. Use distinct branch and do not touch Genesis PR #2.

**M1 — Mobile IDE shell (safe mock/readonly first):** Implement responsive phone/tablet views within existing `workspace/app` without changing desktop behavior. Session list, project tree, editor/diff, terminal panel, capability/connection state, Research-Study-Build-Check steps. Use honest disabled controls when backend unavailable. Test at 360/390/768/1024px and browser accessibility.

**M2 — Local Android proof:** Build Android worker adapter in separate module or native client, test on an actual Android handset with Termux optional. Test explicit permissions, no-root/non-Termux fallback, confined workspaces and process restart; keep unpublished until device tests pass.

**M3 — iPhone/iPad proof:** Use real Files/Working Copy handoff and app-sandbox capabilities. Test on physical iPadOS; do not assume Android Termux abstractions work on Apple devices.

**M4 — Remote gateway:** Only after pairing, identity, authorization, sandbox, TLS and audit gates pass; pair/revoke on real devices; no wildcard CORS/unauthenticated remote endpoint.

**M5 — AI/orchestration + REA study loop:** Connect Genesis/Bridge tools and verified provider/local model adapters. End-to-end safe task: open authorized project → inspect file → propose edit → review diff → run harmless test → commit to feature branch → verify remote hash. Log every stage and error path; never claim this works until actually tested.

**M6 — Packaging:** signed Android build, signed iOS build (requires Apple signing), web/PWA distribution, release provenance, security review. Device availability and store policies are independent deliverables.

### First vertical-slice definition of done

- Phone-sized UI usable at 390px, with correct keyboard/safe-area behavior and no broken desktop layout.
- Read an authorized project file from an actual declared backend OR show 'not connected'; never fake it.
- Run one **harmless** terminal command only through an explicitly authorized backend; capture bounded output and cancellation. If none is available, show `UNSUPPORTED`.
- Show a source-backed REA/Craft feature card with observation, test plan and implementation state.
- Show actual Git branch/commit status and user-approved push; no upload without consent and no credentials in logs.
- CI passes for existing IDE tests plus new platform contract/UI tests; physical device testing separately evidenced.

## 9. Immediate implementation constraints

- Do not modify, merge or reinterpret `jayprophit/Genesis` draft PR #2. Reuse it only after its independent review and relevant blockers.
- Do not create a new Aetherius agent/model/runtime that duplicates `Genesis`, `Agent-Bridge` or the existing IDE.
- Initial `IDE-Workspace` feature branch may hold this proposal, then M1 on its own reviewed commits. Sync authoritative capability/manifest records to `Aetherius-OS` through a separately verified follow-on change; don't unilaterally rewrite cross-repository registries.
- No claim that a native Android/iOS app has already been built or tested.
