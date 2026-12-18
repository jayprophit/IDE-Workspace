# Source audit — pinned, read-only

Bridge: `jayprophit/Agent-Bridge@fda42f3f52115df1c8080ecaa84c005ee904af14`.
IDE baseline: `15691f275c45f94f601922e9d44e7a72dfd125f8`; tested M1: `14c3315bb04c3f62eaf1f54208a22a1910a3e2cd`.
IDE integration tree is identical at both commits: `65454c006de82e92b9977ceb536c8800d956ebf3`.
The 27 downloaded Bridge files were Git-blob verified against the pinned root tree, and their SHA-256/Git-blob bytes rechecked after investigation. See `evidence/pinned-bridge-source-hashes.json`. No proposed patch is applied to them.

All line numbers below refer to that pinned source, not a proposed patch.

| Stage / file | Lines | Read-only source finding and dynamic corroboration |
|---|---:|---|
| IDE `integration/proposal_adapter.py` | adapter validation/translation | Validates digest, disposition/shape, authority-adjacent fields. Baseline and M1 adapter controls pass, including identity/correlation and nested authority-smuggling refusals. Not a permission grant. |
| IDE `integration/bridge_service.py` | 21–84 | Injected launcher imports real runtime/service; substitutes only scripted provider; serves 127.0.0.1. No fake executor. |
| Bridge `actions.py`, build_bridge_action | 102–183 | Directed action shape/verb translation; input does not itself authorize mutation. |
| Bridge `actions.py`, submit_directed_action | 375–484 | Validates principal/owner request, resolves session/workspace, canonical action, idempotency and task binding. F3–F6 API IDs correlate in original traces. F1/F2 use direct tasks instead. |
| Bridge `runtime.py`, authorize_workspace | 665–702 | Workspace root/authorization gate. Each observed failing task has passed preflight before approval/dispatch. |
| Bridge `runtime.py`, register_action | 825–852 | Binds action ID to request/session/task. No observed refusal here explains the six failures. |
| Bridge `runtime.py`, Session._execute | 256–349 | Actual thread calls run_bridge; rec.result uses task_result; terminal status/metrics/events follow history. Not worker_runtime supervised-process dispatch. Terminal records observed for the refused tasks. |
| Bridge `runtime.py`, RuntimeApproval.request | 142–161 | Pauses task on pending approval/event. No direct authorization from UI availability. |
| Bridge `runtime.py`, resolve_approval | 503–513 | Resolves/pops pending ID and signals waiting task. F4 has distinct first/second approval IDs; second decision deny. Scalar return serialization in observer is not API permission. |
| Bridge `policy.py`, ApprovalManager.decide | 148–211 | Approval gate; observed approve-once verdicts precede each failing grant. F3 reads may auto-approve; sanity test has a human decision. |
| Bridge `bridge.py`, approved-action grant path | 1554–1604 | After approval, narrow grant issuance; authoritative branch synthesizes allowed when issuance succeeds rather than querying engine. This is why the executor's later exact policy check matters. |
| Bridge `aether_policy_bridge.py`, canonical_resource | 420–435 | Bare POSIX leading slash is discarded; namespaced root retained as `workspace:` segment. Prefixing before vs after canonicalization differs. |
| Same, exact_policy_resource | 438–463 | Line 457 prefixes an already-canonicalized bare resolved path. Produces `workspace:<TEMP>/...`, not executor's `workspace:/<TEMP>/...`. Rejects patterns/absolute/escaping resource references. R1 candidate location. |
| Same, issue_approved_action_grant | 466–495 | Exact capability/resource, workspace/session subject. Dynamic successful issuance independently recorded for each six failing effects. |
| Same, PolicyEngine.evaluate | 326–349 | Canonical exact match (or boundary-checked explicit prefix grant); no matching grant → deny. No authority should be added to work around R1. |
| Same, issue_session_workspace_grants | 575–711 | Standing profile grants use namespaced resolved workspace; approved exact-grant bug is not demonstrated by passing AUTO_SAFE allow scenario. Approval-driven profiles do not get standing mutation authority. |
| Same, evaluate_capability_request | 724–793 | Validates capability/principal context and evaluates policy; executor results classify default-deny. |
| Bridge `executor.py`, _check_policy | 288–330 | Uses namespaced resolved workspace and matching session subject/capability. Six actual query spellings differ from issued resource at the POSIX root slash. |
| Same, dispatch / _dispatch_inner | 1172–1214 / 1237–1255 | Idempotency handling precedes policy gate; refused result is POLICY_DENIED/executed:false before do_* dispatch. Six actual returns match that gate, not stale replay. Failed-result caching is an adjacent path, not an observed first failure here. |
| Same, Sandbox.resolve | 71–102 | Filesystem confinement, including internal/escape checks. Not reached for the refused writes. Do not relax it. |
| Same, do_write / _record | 485–513 / 398–414 | Write, actual readback/verification, mutation journal. Not reached for the failing writes; zero method entries and empty dispatch journals corroborate policy refusal. |
| Same, do_shell / do_test | 1024–1047 / 1085–1094 | Real subprocess result/test record path. Not reached by F3 sanity command; null result field is not executable failure evidence. |
| Same, effect assertion / verification | 1097–1168 | Replay relies on recorded effect plus world confirmation. No change authorized; no captured STALE_IDEMPOTENCY_RECORD explains these six. |
| Bridge `aether_policy_bridge.py`, revoke | 498–513 | Same exact-resource constructor removes issued grant. Six normal-return revocations observed. Observer represents scalar return as string `True`; checked strictly, not truthiness. |
| Bridge `bridge.py`, dispatch/revoke/history | 1697–1712 | Revoke follows dispatch; not finally-protected. History unconditionally executed:true; refusal kind becomes EXECUTION_ERROR or TEST_FAILURE. R2 candidate. |
| Bridge `bridge.py`, _failure_kind | 190–200 | Recognizes sandbox/timeout text but does not preserve explicit POLICY_DENIED kind. Writes get EXECUTION_ERROR. |
| Bridge `bridge.py`, build_task_result | 268–338 | Mutation files from executor journal; commands/tests from history.executed; denial count from preserved denial kinds. False execution and lost kind produce F3 inflated command/effect and zero denial counts. |
| Bridge `actions.py`, await_outcome / map_action_outcome | 268–297 / 300–372 | Bounded poll; denial special case depends on denial count. Otherwise COMPLETED maps SUCCEEDED. Successful reads/effect:false are legitimate; generic effect-required/error-free rewrite would change semantics. |
| IDE original tests | matrix selectors/line references | Assert actual fixture files and API results. Current first assertions block later positive/negative claims; do not mark their later checks PASS. |

## Dynamic vs static limits

- **Actual:** unmodified A/B suites, exact failure identities, six per-case approval/grant/query/refusal/revoke/terminal spines, bounded fixture hashes; original source remained unchanged.
- **Source-derived:** why exact names cannot match; pre-effect early return; commands_executed null exit field derived from refusal lacking exit_code; how terminal status maps. Original M1's recorded null/ok:false is preserved separately.
- **NOT RUN:** proposed patches/regression behavior, supported-version/native desktop matrix, physical-device/GUI readbacks, exceptional cleanup/exploitation, generic execution adapter/remote security certification.

The profiler has bounded allowlisted coverage and swallows observer errors. Absence alone is not proof. Its complete causal spines are below the cap, and attribution relies on present refusal events plus the unchanged source return branch, not just zero counters. The full sanitized JSONL stream remains in the digest-verified artifact; committed spines are original structured diagnostics, not raw service logs.
