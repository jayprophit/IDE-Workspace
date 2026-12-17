# M1 — safe mobile IDE surface (partial; integration blocked)

## Ownership and baseline

- UI: `jayprophit/IDE-Workspace`, default `master`, baseline `15691f275c45f94f601922e9d44e7a72dfd125f8`.
- Development only: `feature/mobile-agent-foundation`; no merge, release or deployment.
- Agent and execution authority remain Genesis and Agent-Bridge. No competing runtime, native shell, inference implementation or approval authority was created.
- All six supplied ZIP files were read. The architecture/handoff/prototype are preserved verbatim here; the original M0 capability manifest is `M0_CAPABILITIES.json`. The current `MOBILE_AGENT_CAPABILITIES.json` distinguishes the candidate slice from proposed adapters. `PROTOTYPE_VERIFICATION.md` is historical evidence, not a new device test.
- The inaccessible Working Copy checkout and any user's local/uncommitted work were not modified. Changes were staged against byte-verified authenticated Git trees, not a replacement checkout of the user's workspace.

## Use and scope

Open the existing IDE with `?mobile=1`, or choose **Mobile layout** in the header. Phone widths <=760px select the mobile presentation automatically; 768/1024px can explicitly select it, leaving desktop layout preferences intact. This is responsive React web UI, **not** a signed native app or an installed PWA/offline service worker.

The six keyboard-labelled navigation buttons expose Project, Editor, Console, Versioning, Sessions and Study. They do not create a second workspace/task/session state. Safe-area padding, 44px targets, visible focus, 16px inputs and a short-viewport layout are CSS foundations; actual Apple/Android keyboard and assistive-technology behavior require device checks.

### Reused paths, not duplicate services

| Surface | Existing authority/controller | M1 behavior |
|---|---|---|
| Project/file read | `App.tsx` + `listWorkspace` / `readWorkspaceFile` | Existing Bridge reads or a real error; no invented project files |
| Editor | Existing editor buffer | In-memory edits; before/draft comparison, not a patch engine; explicit local export |
| Local import | Browser File API, selected document only | <=1 MiB text draft; binary NUL rejected; no directory/native permission or automatic upload |
| Console | Existing terminal/history controller | UNSUPPORTED for mobile execution; no automatic host session creation in a mobile mount, no terminal submission, no mobile cancellation promise; displayed history limited to 32 KiB per stream |
| Versioning | Existing `gitWorkspace(..., 'status')` | Actual response only, existing 300-character summary; no stage/commit/push/PR or native Git adapter |
| Sessions | Existing runtime inspector/session/event clients | Manual read-only inspection; no mobile task runner or approval action |
| Study | Pure feature dossier | Source/license, facts vs hypotheses, implementation, plan, manual check outcome, commit/evidence reference, risks, gaps, reviewer acknowledgement |

Host write/create/delete/rename/save actions are disabled in mobile presentation, including callback guards. A local draft cannot accidentally be saved to a host after resizing to desktop. Declined replacement and asynchronous editor-version changes do not silently discard a draft. Local drafts and dossier notes remain **in memory only**, survive surface navigation, and are not uploaded, placed on the clipboard, stored in localStorage, or committed automatically. Export before reload. No document-provider/Working Copy handoff or durable offline cache is claimed.

## Capability boundary

`src/mobile/capability.ts` is a versioned, fail-closed UI snapshot decoder and adapter descriptor selection. Modes: `android-app`, `android-termux-opt-in`, `ios-ipados-sandbox`, `remote-bridge`, `offline`. It rejects unknown versions, duplicate/invalid capabilities, mismatched transports/locations and extra authority-like fields. Each descriptor has `getCapabilities()`; **none offers execute()**. Offline drafts exist; the four execution adapters are not implemented.

Reachability of the legacy Bridge is not authenticated mobile identity. No secure mobile handshake is exposed by the current Bridge client. Selecting a target changes diagnostics only; it does not connect, request permission, assert owner authorization or change host policy. Even a future valid `requestable` snapshot is just a UI hint: host-issued identity, scoped arguments, immutable request digest, single-use expiry-bound approval, revocation, isolation and resource budgets must be enforced by the actual host. Client width/CSS/disabled buttons are not security boundaries. Existing desktop policy/transport behavior was not promoted as a secure mobile gateway.

No `owner_authorized=True` mobile path, unauthenticated remote server, downloaded install script, background execution service, mic/camera/clipboard permission or model/provider access was added. No account secret or device key is accepted by this UI.

## Evidence gate semantics

Study needs feature/target and public HTTPS provenance, license/permission and observed behavior. Build needs independent implementation notes, test plan and risk record. Check stays NOT_RUN/FAIL/BLOCKED/CANCELLED until actual measurements, an exact commit and an evidence permalink are supplied. Review-ready additionally requires no open gaps and explicit reviewer acknowledgement.

All entered results are visibly **user-reported, not independently verified**. Ready is not a release, an execution grant, proof of execution, or an independent review. Export always states `execution_authorized:false`, `release_authorized:false`, `independently_verified:false`. Editing evidence clears acknowledgement and stale export. URLs are not fetched; query-bearing/credential-bearing/non-HTTPS evidence links are rejected by the gate. Do not enter secrets or private paths.

## Verification — distinguish execution environments

At candidate preparation, Node/npm, Chromium and native subprocesses are unavailable in the iPad session; Crabbox is not configured. Therefore local typecheck/Vite/Vitest/Bridge/Chromium results are **NOT RUN**, not PASS. The checked-in CI runs these on GitHub's actual Linux runner; its observed results will be recorded separately in `M1_VERIFICATION.md` with the exact tested commit. No hosted status is assumed here.

CI preserves all original frontend and integration tests, adds contract/dossier/UI/controller tests and runs the original supplied eight-test M0 reference separately. The portable mobile browser harness reuses the existing Vite-preview/puppeteer-core approach, with real headless Chromium at 360/390/768/1024 and a 1440 desktop smoke. Every Bridge response there is an explicitly intercepted **fixture**, not a real device/host. Tests check touch geometry, horizontal overflow, short-viewport navigation, file/Git client bindings, disabled execution and console errors. The old Windows-specific `verify-shell.mjs` is preserved, not passed off as a newly executed cross-platform proof.

The previous Bridge CI lacked its sibling checkout and could skip live cases. M1 CI checks out the current observed Agent-Bridge main revision `fda42f3f52115df1c8080ecaa84c005ee904af14` read-only as a pinned test fixture, sets `AGENT_BRIDGE_ROOT`, runs unchanged tests against ephemeral loopback services, and publishes actual errors/skips instead of treating job color as coverage. No Bridge repository is changed. Test fixtures perform only their existing temporary-workspace scenarios; no model download/training or production approval is authorized. Actions are pinned to authenticated observed commits, permissions remain contents:read, preview/Bridge test services bind loopback, and all processes end with their jobs.

Reproduce on a real Node>=22/Node24 Linux machine (or Settings → Crabbox):

```sh
cd workspace/app
npm ci
npm run build
npm test
node --experimental-strip-types --test ../../docs/mobile/prototype/capability.node.test.mjs
CHROME_BIN=/usr/bin/google-chrome node scripts/verify-mobile.mjs
# With a separate reviewed Agent-Bridge checkout:
cd ..
AGENT_BRIDGE_ROOT=/path/to/reviewed/Agent-Bridge python -m pytest integration/tests -q
```

Native Android/iOS builds, physical devices, actual soft keyboards, voice, push, model inference, authenticated pairing/revocation, mobile tool execution and Working Copy round trips are NOT RUN / NOT IMPLEMENTED.

## Governance reconciliation (read-only upstream)

Read Aetherius-OS `build.yaml` blob `af26c72731d87840ad26d1043c7262d7baf98d0a` and `docs/BUILD-MANIFEST-REGISTRY.yaml` blob `94a0cfa0b5328ac31e2b2720fd0f3d4799eeb10d`. The registry identifies IDE-Workspace as independently usable, with its own repository; governance is not an execution dependency. Its VERIFIED status is older build evidence, not proof of this mobile slice. The IDE's old manifest also predates the present branch and contains historical issue records. This branch records current M1 limitations without deleting those records. Authoritative cross-repository capability/registry synchronization needs a separately verified follow-on; no Aetherius-OS write was made.

## Smallest subsequent milestones (not implemented)

1. **M2 Android:** independently scoped native module; optional official RUN_COMMAND Termux opt-in; explicit permission/no-root/non-Termux fallback; confined fixture project; one harmless approved command, bounded output/cancellation, denial/revocation/process-restart evidence on an actual handset. Never use a diagnostic snapshot as authority.
2. **M3 iPad:** one real Files import → edit → explicit export round trip, then documented user-mediated Working Copy handoff; app-sandbox/bookmark/lifecycle tests on physical iPadOS. No generic shell/background-agent promise.
3. **M4 remote:** implement and separately review TLS pairing, scoped host identity, expiry/single-use approval digest, replay/mutation rejection, revocation, redaction and OS/workspace isolation before any mobile execution. Resolve relevant Genesis F01–F05 risks; F06 CI assurance is not a sandbox or authorization fix.

No merge, deployment, Phase 4 or automatic execution is included.


## Observed outcome

Run 50052608818 at code commit `14c3315bb04c3f62eaf1f54208a22a1910a3e2cd` passed frontend build, all 547 Vitest cases (33 files), the original M0 reference step, and all 54 real Chromium fixture checks. The real Bridge job ran 48 unchanged tests: **42 PASS / 6 FAIL / 0 SKIP**. Read `M1_VERIFICATION.md` and `M1_CI_EVIDENCE.json`; this is not an overall green M1. The six failures concern expected approved effects/test-command execution at an unchanged integration seam. Root cause is not established; no authorization or assertion was bypassed to make them pass. Separate diagnosis/approval is needed before trusting execution or declaring the full milestone complete.
