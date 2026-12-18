# Proposed regressions — NOT IMPLEMENTED OR RUN

M1B authorization stops before production fixes or patched validation. The `.PROPOSED` files are text proposals only. AST parsing is not a test execution. Use a separately approved Agent-Bridge feature branch; retain every original assertion and negative control.

## Acceptance matrix for a future authorized implementation

| Contract | Required real observation / counterexample |
|---|---|
| Exact approval is usable | Approved POSIX write creates exactly the intended file, reads back exact bytes/hash and records a matching journal entry. Approved fixture sanity command launches a real process and returns its actual exit code. Neither an approval ID nor a dispatch event is effect evidence. |
| No grant expansion | Neighbor file/workspace, different session/subject/capability, changed action digest/content and other move/copy target remain unauthorized. No wildcard/standing mutation grant. Preserve default-deny. |
| Single use | Fresh second effect asks again; denying it leaves the first approved effect intact. Reusing consumed/unknown approval ID is rejected. Confirm grant removal after success and explicit refusal, and separately review/test exception/cancel/timeout cleanup. |
| Resource confinement | Reject glob/metacharacter, absolute/already-namespaced and escaping references. Exercise lexical aliases, backslashes, symlink escape, internal `.bridge`, sibling-prefix and both source/destination boundaries. Never weaken Sandbox.resolve to make a grant work. |
| Refusal truth | An actual post-approval executor policy refusal remains POLICY_DENIED / executed:false; history distinguishes dispatch attempt; no mutation/command journal or effect; denial count and DENIED outcome agree. Unit-testing record conversion is not proof of an OS effect and must not replace the real integration check. |
| No fabricated command | Pre-launch policy refusal produces no commands_executed/test-run record, no claimed PID/exit code and no effect. Separately distinguish nonexistent executable, launch failure, timeout/cancel, real nonzero exit and real successful exit using actual subprocesses and bounded fixture commands. B alone does not complete that broader execution-attestation schema. |
| Preserve legitimate semantics | Successful read may be SUCCEEDED with effect:false. A real executed failing fixture test must retain nonzero exit / failed-test evidence; it must not become a fictitious successful test or be confused with a never-launched command. Preserve the original inspect/buggy-test/fix/rerun assertions. |
| Idempotency and replay | Exact same completed effect is replayed only after world-state verification; forged/missing/tampered world evidence is not accepted. Different digest/target is not silently deduplicated. Use fresh IDs when rerunning tests against changed code, as original fixtures already do. No server/client cached status may substitute for readback. |
| Ordering and resources | Approval wait precedes mutation; execution.started is not launch proof; terminal result and filesystem/journal agree. Keep test workspaces disposable, services loopback-only, process groups owned/terminated, wall-time limits and bounded output/storage. Test parallel sessions without cross-grants or stale results. |
| Supported desktop runtime | Run on real supported Python >=3.13 Linux; reproduce historical 3.12 only as an explicitly unsupported comparison. Validate native Windows/macOS roots, drive/UNC/backslash/symlink behavior separately. Do not claim native compatibility from Path strings on another OS. |
| Existing application | Unchanged 48 real integration cases, build, all existing frontend tests and original Chromium fixture matrix still required. Retain M1 evidence as historical; add new evidence with exact source/runtime hashes. |

## Proposed policy-only code

`proposals/C-policy-regressions.PROPOSED.py.txt` sketches six stdlib unittest methods. They test policy identity without executing commands or mutating fixture files. They are not a runtime, approval-channel, sandbox or filesystem-effect proof. They must be placed/reviewed/run only after implementation authorization. No PASS result is claimed for them here.

## Reproduction of current failures (already run, not a patched recipe)

With the fixed Bridge checkout, exact comparison dependencies and an unchanged IDE checkout, run from its `workspace` directory:

```
AGENT_BRIDGE_ROOT=<pinned-bridge-checkout> python -m pytest integration/tests -q
```

For one failure, substitute `integration/tests/<selector>` from `FAILURE_MATRIX.json` (the selector includes file/class/test). The hosted bounded harness supplies the exact checkouts/environment, an uninstrumented A/B control and each diagnostic case once. Do not repeat until green or change approval/profile/runtime versions to obscure failure. Full output is deliberately not committed; sanitized identities/outcomes and known-fixture hashes are sufficient evidence.

**48/48 is a future acceptance target, not an M1B result or a promise that the two candidates resolve every later assertion.** No merge, integration, deployment, physical-device execution, remote execution or release is authorized by this document.
