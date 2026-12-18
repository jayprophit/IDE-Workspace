# Mobile M1B — final read-only investigation

Start with [REPORT.md](REPORT.md), [six-failure matrix](FAILURE_MATRIX.json), [source audit](SOURCE_AUDIT.md) and [proposed regressions](REGRESSIONS.md).

- Actual unmodified baseline and M1: **42 PASS / 6 FAIL / 0 SKIP each**, same VM/environment/pinned Bridge and identical failure set.
- Actual first divergence, independently recorded for all six: approved exact-resource grant loses POSIX root slash; executor query retains it and correctly denies before effect.
- Separate reporting defect: explicit refusal is marked executed and loses POLICY_DENIED, inflating command/effect or success claims.
- Investigation workflow remains **red**. The green artifact-readout workflow ran **no tests**.
- Production patches, proposed regressions, patched validation, physical devices and execution adapters: **NOT RUN / NOT IMPLEMENTED**.
- Proposals are text only. M1 evidence/feature branch, Agent-Bridge production, Genesis protected branches and PRs remain unchanged. No merge, deployment, release or training.

`PLAN.md` and its original pre-execution observations are retained as a historical planning snapshot, not a current status report. `evidence/` contains sanitized structured diagnostics/provenance, not raw logs/private files. `FILES_SHA256.json` lists committed investigation bytes (excluding itself). Full original sanitized streams are additionally retained in the digest-verified GitHub artifact, subject to its 14-day expiry.

**STOP after findings and recommendations. New authorization is required for implementation.**
