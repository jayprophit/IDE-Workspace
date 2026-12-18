# Mobile M1B — bounded read-only Bridge investigation

Owner authorization: investigate six existing failures, compare the exact pre-M1 and M1 tested commits, propose but do not apply production fixes. No production policy changes, mobile/remote execution, PR changes, merge/deploy/training.

## Verified inputs and preserved evidence

- IDE M1 feature head: `5bcd4d54e29ec9b2d8181996f725ba7a5b2bbc6e`, unchanged.
- Pre-mobile baseline/default master: `15691f275c45f94f601922e9d44e7a72dfd125f8`.
- M1 tested code: `14c3315bb04c3f62eaf1f54208a22a1910a3e2cd`.
- Agent-Bridge current main/pinned fixture: `fda42f3f52115df1c8080ecaa84c005ee904af14`.
- Baseline and M1 integration tree: identical `65454c006de82e92b9977ceb536c8800d956ebf3`.
- Existing M1 build/547 frontend/54 Chromium passes, real Bridge 42 PASS/6 FAIL, physical devices NOT RUN and disabled mobile execution are preserved, not reclassified.
- Historical baseline workflow 39583545101, Bridge job 119166750978: actual log counters **26 passed / 22 skipped**. Its green status did not establish live-Bridge coverage.

## Bounded execution plan

One isolated GitHub-hosted investigation job runs the exact unchanged full integration suite at baseline and M1 on the same VM, same pinned Bridge, Python 3.12.16 and the dependency versions observed in the M1 log. Neither full run has diagnostic instrumentation. Then each of the six failing tests runs once with a CPython profiling observer. These are diagnostic repetitions, not retry-to-green. No source, policy decision, permission, approval, result or assertion is replaced. No proposed patch is applied.

Services are the original test-owned ephemeral loopback services and disposable fixture workspaces only. The observer records allowlisted IDs/status/capabilities, canonical resource shape, dispatch results, journal counts, and bounded hashes of known fixture files. It does not retain prompts/content, credentials, environment dumps or personal paths. Profiling adds timing overhead; compare its results separately against the uninstrumented controls. The runner terminates each test process group; per-process timeouts and a 15-minute job cap bound execution.

Only sanitized JSON/JUnit attributes/profile data are retained. Raw pytest output is discarded; temporary JUnit assertion bodies are deleted after extracting test names and outcomes. Tracked-source diff checks and Python-byte hash comparisons guard read-only source use. An investigation workflow remains red if original tests fail; that is not disguised as PASS.

## Current observations (before hosted A/B)

Pinned-source in-memory policy probe on iPad CPython 3.14 reproduces an exact-resource mismatch for a synthetic POSIX workspace: issued `workspace:m1b-policy-fixture/proj/gate.txt`, queried `workspace:/m1b-policy-fixture/proj/gate.txt`; grant issued, lookup denied, grant revoked. No file/command dispatch occurred. This is not a full Bridge test, Linux execution, or proof that every failure has the same cause. Hosted A/B and per-case traces are still pending at this commit.

Agent-Bridge declares Python >=3.13 while M1 used 3.12.16. Preserve 3.12.16 for this comparison and report the compatibility discrepancy; do not switch versions/platforms to manufacture green.

## Deliverable gate

After execution, preserve six-failure lifecycle matrix, actual A/B totals, sanitized causal evidence, source-line references, unapplied minimal proposals, security/desktop compatibility risks, required implementation approvals and physical Android/iPad milestones. Keep findings on `investigation/mobile-m1b-bridge`, never modify the M1 branch, Agent-Bridge, Genesis PRs #2/#3 or protected branches. STOP after investigation/recommendations.
