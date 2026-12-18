# Mobile M1B — read-only Bridge investigation: final findings

**Disposition: investigation complete; production integration remains BLOCKED. STOP.**
No production patch was applied. No assertion, approval, policy grant rule, mobile execution capability, existing PR, deployment or release was changed. The M1 branch and its historical records remain unchanged.

## 1. Answer and evidence strength

The same six failures occur on the unchanged pre-mobile baseline and M1 tested code under the same pinned Bridge and environment. M1 did **not introduce these six failures**. Per-case evidence establishes the same first divergence for each: an approved exact-resource grant loses the POSIX root slash, while the executor queries with that slash. The executor correctly defaults to deny and performs no approved mutation/command.

Two additional, distinct evidence-propagation defects obscure that refusal: the Bridge records a rejected dispatch as `executed:true`, and replaces `POLICY_DENIED` with `EXECUTION_ERROR` or `TEST_FAILURE`. This makes an unlaunched test command appear in `commands_executed` with `effect_achieved:true` (F3), and maps refused writes to `SUCCEEDED` with no effect (F4–F6). These are not evidence that an effect happened.

This establishes the observed first failure, **not** that the proposed fixes will produce 48/48. Several later scenario assertions were never reached. No patched suite was run.

## 2. Preserved inputs and actual execution

| Input | Fixed identity |
|---|---|
| IDE pre-M1 baseline / master | `15691f275c45f94f601922e9d44e7a72dfd125f8` |
| M1 tested code | `14c3315bb04c3f62eaf1f54208a22a1910a3e2cd` |
| Preserved M1 feature head | `5bcd4d54e29ec9b2d8181996f725ba7a5b2bbc6e` |
| Identical baseline/M1 integration tree | `65454c006de82e92b9977ceb536c8800d956ebf3` |
| Pinned Agent-Bridge main | `fda42f3f52115df1c8080ecaa84c005ee904af14` |
| Investigation harness commit | `06b186ed8dbc6d98081e2bb143e63ca7583150b7` |
| Artifact-only transport commit | `69b4a3276154e49409619526cc259f691f0013f7` |

Actual [investigation run 50370247075](https://github.com/jayprophit/IDE-Workspace/actions/runs/50370247075), job `155394946302`, is **failure**, as required when unchanged tests fail:

| Invocation | Instrumentation | PASS | FAIL | ERROR | SKIP | Exit / timeout |
|---|---|---:|---:|---:|---:|---|
| Full baseline suite | none | 42 | 6 | 0 | 0 | 1 / no |
| Full M1 suite | none | 42 | 6 | 0 | 0 | 1 / no |
| F1–F6, each once | read-only CPython profiler | 0 each | 1 each | 0 | 0 | 1 each / no |

Both controls used **one hosted Linux x86_64 VM**, CPython **3.12.16**, pip **26.3**, pytest **8.4.2**, iniconfig **2.3.1**, packaging **26.4**, pluggy **1.7.0**, pygments **2.21.0**. Actual image: `ubuntu26`, `20261129.15.1` (the recorded identifier also matches M1's image; this is not inferred from `ubuntu-latest`). Source hashes before/after and tracked-source diff checks passed. Original test identities, all 48 outcomes per control, integration source hashes and environment are in [comparison.json](evidence/comparison.json).

Historical baseline run `39583545101`, job `119166750978`, recorded **26 passed / 22 skipped**. Its historical green status did not establish execution of those 22 cases. It is preserved as historical evidence, not retroactively marked failed. Original M1 remains build PASS, 547/547 frontend checks, 54/54 Chromium fixture checks, real Bridge 42 PASS/6 FAIL, physical devices NOT RUN.

**Compatibility discrepancy:** Bridge declares Python >=3.13; M1 used 3.12.16. The A/B comparison intentionally retains 3.12.16. The observed refusal occurs before subprocess launch and is independently reproduced by the unchanged policy module on iPad CPython 3.14. This does not certify general 3.12 support, nor replace a future supported-version validation.

## 3. Actual lifecycle and trust boundaries

1. **Proposal → IDE adapter:** `proposal_adapter.py` validates proposal shape, parameter digest and authority-adjacent keys. These are requests, not grants. The original adapter/negative controls pass in both full suites.
2. **Intake → session/task identity:** `actions.py:375–484` validates, translates, resolves the workspace/session, binds action identity/idempotency and submits a real runtime task. F1/F2 instead use the original direct task API with scripted model actions; they do not traverse proposal intake.
3. **Runtime preflight:** `runtime.py:256–349` validates the workspace, creates a real task thread and calls `run_bridge`. The six tasks reach approval/dispatch, not workspace-preflight refusal. The supervised `worker_runtime.py` process path is not the path used here.
4. **Approval:** `RuntimeApproval.request` (`runtime.py:142–161`) waits for a real decision; `Session.resolve_approval` (`503–513`) resolves the pending ID. Every failing effect has an observed `approve-once` verdict. F4 additionally requests a distinct second approval and receives `deny`.
5. **Grant:** `bridge.py:1554–1604` materializes an exact, session-scoped action grant. In authoritative approval modes its outer policy result is an issuance-success placeholder, not another engine lookup. `exact_policy_resource` (`aether_policy_bridge.py:438–463`) builds the wrong POSIX spelling.
6. **Dispatch → executor policy:** `Executor._check_policy` (`executor.py:288–330`) queries the session subject/capability using `workspace:/<TEMP>/proj/...`. `PolicyEngine.evaluate` (`aether_policy_bridge.py:326–349`) compares canonical exact resources. `workspace:<TEMP>/...` is different from `workspace:/<TEMP>/...`. Each refused executor result is `{ok:false, executed:false, kind:POLICY_DENIED}` with default-deny error classification.
7. **Effect / verification / journal:** `_dispatch_inner` (`executor.py:1237–1255`) returns before `do_write`, `do_test` or `do_shell`. No mutation journal entries exist for those dispatches. The ordinary write→readback/hash→journal path (`485–513`) is **not reached**, not demonstrated broken. Every issued failing grant is observed revoked after the normal dispatch return.
8. **Evidence and outcome:** `bridge.py:1705–1712` overwrites refusal kind and records `executed:true`. `build_task_result` (`268–338`) builds commands from that history and counts policy denials only when their kind survives. `map_action_outcome` (`actions.py:300–372`) maps COMPLETED to SUCCEEDED unless denial count/no-effect says otherwise. COMPLETED means loop termination, not achievement.
9. **IDE integration readback:** unchanged Python integration clients poll actual HTTP outcomes and assert actual fixture filesystem bytes. These are not physical-device or editor-GUI readbacks. Mobile navigation success and a Ready/requestable UI state confer no executor authority.

The original injected launcher substitutes **only the model provider**. Runtime, policy, approval, executor, loopback HTTP and fixture filesystem are real; no fake executor, mocked subprocess result or fabricated journal was used.

## 4. Six failures, independently attributed

Exact selectors and machine-readable evidence are in [FAILURE_MATRIX.json](FAILURE_MATRIX.json). For each resource below, the issued value is `workspace:<TEMP>/proj/<resource>` and the denied executor query is `workspace:/<TEMP>/proj/<resource>`. Session subject and capability agree; the resource differs. All six have zero observed `Executor.do_write` and `Executor.do_shell` calls.

| Case / unchanged assertion | Actual approval → first divergence | World / journal / outcome | What remains unproved |
|---|---|---|---|
| **F1** approved vertical slice, `test_bridge_vertical_slice.py:159` | approve-once; `filesystem:write`, `gate.txt`; exact grant/query mismatch → POLICY_DENIED | `gate.txt` absent at dispatch return and service stop; journal empty; terminal task effect false, denial count 0, error EXECUTION_ERROR | Later created-file/journal/effect assertions are not reached. |
| **F2** approval authorizes only its effect, same file `:188` | approve-once for `gate.txt`; same independently recorded mismatch/refusal | Approved file absent; empty journal; terminal effect false, EXECUTION_ERROR | The later never-approved-effect exercise is not reached; this red test does not establish an approval leak. |
| **F3** inspect-plan-fix-verify, `test_expanded_workflow.py:252` | Two reads really succeed. Sanity-test approve-once grants `shell:execute` for fixture command `python -m pytest test_sanity.py -q`; mismatch → refusal **before launch** | `calc.py` remains 36 bytes, SHA-256 `9af6d94b08f7884e06460c7bbfa337e773eeac1f4e7eae9da4c69310a8c3a2da`; journal empty. Yet task reports one command, TEST_FAILURE, effect true and SUCCEEDED. Source-derived exit_code is null because refusal has no exit_code. Original M1 also recorded null/ok:false. | No sanity subprocess ran; this is not evidence of missing pytest/executable or a failing sanity test. Buggy baseline test, fix write, rerun and final verification are not reached. |
| **F4** stale approval, same file `:372` | First approved `calc.py` write refused by independently recorded mismatch. A distinct second approval is observed WAITING_APPROVAL then denied. | `calc.py` retains the same original hash above; first task SUCCEEDED/effect false; empty mutation journal. Final expected fixed-world assertion fails. | No stale approval reuse is demonstrated. The first approved mutation never happened; successful first effect plus stale-ID isolation still needs later validation. |
| **F5** repeat core flow, same file `:394` | Round-0 approve-once for `round0.txt`; mismatch → POLICY_DENIED | Round-0 file absent; journal empty; SUCCEEDED with effect false, denial count 0, EXECUTION_ERROR | Stops in round 0; round 1 / full repeatability is not tested by this failed scenario. |
| **F6** proposal ASK slice, `test_proposal_vertical_slice.py:217` | Proposal/action/task/pending approval correlate; approve-once for `scenario.txt`; mismatch → POLICY_DENIED | File absent; journal empty; SUCCEEDED/effect false, denial count 0, EXECUTION_ERROR; file read raises | The later stale approval-ID rejection assertion is not reached. |

[Case traces F1–F6](evidence/) preserve the actual allowlisted IDs, sequence/timing, verdict, exact resource shape, dispatch refusal, revocation, terminal result and known-file hashes. Their causal spines contain 10/10/29/19/15/14 records respectively, below the 60-record cap. Original full sanitized profile streams remain in the artifact.

## 5. Findings and exclusions

### R1 — confirmed resource-identity mismatch (all six first failures)

`canonical_resource('/tmp/...')` discards an unprefixed absolute path's leading slash. `exact_policy_resource` canonicalizes that path **before** prefixing `workspace:`; the executor prefixes first. Canonicalization retains the scheme root differently, so the names cannot match. This is a fail-closed functional defect in grant construction, **not grounds to bypass policy or issue broader grants**. The unchanged pure-policy iPad reproduction corroborates the algorithm independently of Linux/native execution.

Reads in F3 do not refute this: the executor's second policy gate applies to mutations/commands, not read actions. Standing AUTO_SAFE grants also use the executor-compatible namespace; the passing allow scenario does not validate approval-issued exact grants.

### R2 — confirmed refusal/effect evidence corruption

Explicit executor `executed:false` is overwritten in Bridge history. POLICY_DENIED becomes EXECUTION_ERROR for writes or TEST_FAILURE for tests. Consequently denial count remains zero. F3 counts a command never launched, making effect true; F4–F6 map refused writes to SUCCEEDED even with effect false. The same history also feeds runtime execution metrics. `execution.started` is emitted before executor authorization and cannot be treated as performed-effect proof.

Do **not** fix this by changing every no-effect outcome to FAILED: successful reads legitimately have effect false, and an actually executed test with nonzero exit can legitimately report completed command execution plus failed tests. Preserve these distinct facts.

### R3 — coverage/environment gaps, not demonstrated causes

Historical skips and declared Python-version mismatch are real assurance gaps. Neither explains away the current A/B equality or the captured pre-effect policy refusal. The unchanged suite has meaningful passing denial, cancellation, malformed/digest/authority-smuggling, no-channel and multi-resource controls; this is not a full security certification.

**Not supported as the first cause of these six:** M1 responsive code, pending approval never answered, lost action/task identity, stale result replay, missing workspace, OS filesystem denial, worker-process sandbox rejection, missing executable, actual failing sanity command or late filesystem completion. Refused results have POLICY_DENIED, not STALE_IDEMPOTENCY_RECORD; dispatch/refusal/terminal records precede final world snapshots. These exclusions are bounded to the observed paths, not claims that no such bugs exist elsewhere.

## 6. Unapplied proposals and separate regression authorization

- [A: one-line POSIX namespace alignment](proposals/A-posix-resource-canonicalization.PROPOSED.patch): canonicalize the **namespaced** resolved workspace, rather than prefixing an already-canonicalized bare path. Retain exact resources, default-deny, per-session subject/capability, glob/escape rejection, confinement and revocation. This changes effective authorization and requires security review even though it is one line.
- [B: preserve explicit executor refusal](proposals/B-preserve-executor-refusal-evidence.PROPOSED.patch): retain POLICY_DENIED before generic/test failure classification; record dispatch_attempted separately; respect explicit executor executed:false. Existing denial aggregation can then report DENIED instead of fabricated success. **Partial compatibility shim only:** results without execution metadata retain legacy assumptions; this is not a complete execution-attestation schema or a proof of correctness for launch failures, timeouts, replay or exceptions.
- [C: six proposed policy-only regression methods](proposals/C-policy-regressions.PROPOSED.py.txt): exact approved write and fixture test command match the executor-shaped query; no neighbor/capability/session/workspace expansion; globs/absolute/escaping references refused; precise revocation; lexical aliases stay one effect. Text only, not discovered, imported or run. AST syntax was checked, not test behavior.
- [REGRESSIONS.md](REGRESSIONS.md) specifies the necessary **real integration and adversarial** follow-up, including command-not-launched, actual return codes, single-use approval, replay/readback and desktop compatibility. No original assertion should change.

A and B are separate candidate corrections, not an applied combined fix. Fixing R1 can expose later defects currently masked by the first refusal. **48/48 is a future acceptance target, not an achieved or guaranteed result.**

## 7. Security and compatibility conditions

Before implementation, require owner approval for an isolated Agent-Bridge fix branch and independent security review of canonical identity/evidence semantics. Keep all protected/M1/Genesis branches and PRs separate. Review both grant issuance and revocation using the same identity; never remove the executor gate or turn an exact action into a workspace wildcard/standing grant. Preserve approval/session/subject/action-digest binding, no authority smuggling, multi-resource checking, idempotency verified against actual filesystem state, protected-internal and symlink/traversal confinement, resource/time bounds and fail-closed unknown outcomes.

All observed normal-return grants were revoked. Exception/cancellation cleanup is **not proven**; the current revoke call follows dispatch rather than residing in a finally block. A separately authorized adversarial test/review is required; no exceptional-path fix or exploit was attempted here. Likewise command identity currently shares path canonicalization; the narrow proposal is not a general proof of safe arbitrary-command equivalence.

Do not simply require zero error entries or effect true for all SUCCEEDED outcomes: that would break legitimate reads and the original failing-test-baseline workflow semantics. Preserve actual launch/result/test-quality distinctions. Native Windows/macOS path behavior, drive/UNC cases and supported Python >=3.13 require real future validation; POSIX string simulation is not a native desktop test.

Genesis F01–F05 proposals and F06/PRs #2/#3 remain separate and unchanged. F06 structural evidence consistency does not attest to filesystem effects or a trustworthy producer.

## 8. Next Android / iPad milestone (recommendation only)

**M2: physical-device read-only validation** of the already-tested M1 frontend, with owner-approved test artifact/preview access. Android phone/tablet Chrome (and TalkBack), iPad Safari with full/split view (and VoiceOver): six-surface navigation, portrait/landscape, keyboard/focus/safe-area behavior, editor scrolling, selected-file import/export, in-memory draft-loss messaging, diff/history visibility and honest capability diagnostics. Capture device/OS/browser/viewport, steps, actual result and limitations. No physical tests have been run. An in-app WebView is not a substitute for Safari evidence; Working Copy checkout is inaccessible here and was not modified.

**M3: separately approve Bridge fixes and isolated integration validation**, then pin the reviewed Bridge commit in a separate integration experiment. Require the unchanged 48-case suite plus new adversarial tests, original frontend/build/Chromium checks and supported-version/desktop validation before any integration decision. No release, merge or deployment is implied by tests passing.

**Future adapter design only:** optional Termux, iPad sandbox/Working Copy interchange and authenticated remote workers remain unimplemented. Any execution adapter needs explicit opt-in, verified capability handshake, workspace confinement, session-bound single-use approval for an exact effect/digest, replay protection, actual readback, bounded process resources and revocation. iPad cannot run the native Node/subprocess toolchain here. Crabbox is unconfigured; Settings → Crabbox is an optional future Linux connection, not an adapter implemented or used by M1B. No mobile command submission or externally exposed worker/service is enabled.

## 9. Evidence transport, limitations and closeout

The initial case annotations were truncated by GitHub at 4096 characters; they are **not** the complete evidence. Artifact `17260326324`, `mobile-m1b-investigation-50370247075`, archive SHA-256 `2d40f83e1ca341a1227a414169e73c5f8f87e22694ef39a8b24cfc43d318358a`, contains the complete sanitized comparison, six causal spines and full sanitized profile JSONL streams (14-day artifact retention).

[Readout run 50371537736](https://github.com/jayprophit/IDE-Workspace/actions/runs/50371537736), job `155399470793`, **success**, retrieved this existing archive and verified its exact authenticated digest; it ran **no tests**. Its isolated workflow uses read-only `actions:read` for artifact access, not any production execution grant. The short-lived CI token was used only with GitHub's API, never sent to signed storage, printed or persisted. Three bounded checksum-protected chunks reconstructed the complete selected JSON payload on iPad (66,472 bytes). This transport success does not reclassify the failing investigation.

Only sanitized original test identities/statuses, fixture IDs/resource shapes/errors and known-file existence/length/hashes are committed. No credentials, private workspace contents, raw service/pytest logs, temporary JUnit bodies, generated launchers, build output or dependency directories are committed. Structured JSON values are preserved without alteration; committed evidence uses normalized JSON serialization with a final newline, not purported raw archive byte copies. No result is rewritten.

Profiler overhead exists. Scalar Boolean returns are serialized by the original observer as the identifier string `True`/`False`; the initial local matrix-projection check expected a Boolean and failed. The projection was corrected to strict equality with `True`, not generic truthiness; no original test or source was changed or rerun. Both the preliminary type-check failure and the successful consistency checks are preserved in `evidence/findings-checks.json`. The observer deliberately catches its own exceptions without affecting application returns, so an absent event alone is not proof. Attribution combines present approval/grant/query/refusal/terminal events, unchanged source control flow, independent policy reproduction and actual fixture snapshots. Its `subprocess_shell_calls` field counts `Executor.do_shell` calls, **not a universal OS syscall audit**. No snapshot includes arbitrary files; fixture sampling is bounded. A/B controls have no observer. No local iPad native suite, patched suite, physical-device test, native desktop matrix, model training or release was performed.

Files and byte hashes are listed in `FILES_SHA256.json` (excluding that manifest's own bytes). Final remote ref/tree/hash verification is recorded separately in the session closeout. Findings exist only on `investigation/mobile-m1b-bridge`; production implementation requires new authorization. **STOP after recommendations.**
