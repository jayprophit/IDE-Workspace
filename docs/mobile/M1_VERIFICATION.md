# M1 verification ledger

Candidate baseline: `IDE-Workspace@15691f275c45f94f601922e9d44e7a72dfd125f8`, branch `feature/mobile-agent-foundation`.

| Gate | Actual state at candidate preparation |
|---|---|
| Supplied ZIP | Six files read; SHA-256 provenance in SOURCE_MANIFEST.json |
| Repository source inputs | Authenticated fixed Git trees; downloaded files byte-verified |
| Local typecheck / Vite / Vitest / M0 Node tests | NOT RUN — this iPad has no Node/npm |
| Local Bridge / Chromium | NOT RUN — native subprocesses unavailable; Crabbox not configured |
| Hosted CI | PENDING — requires publishing the isolated candidate branch; not accepted passing evidence |
| Android / iPadOS native builds / physical devices / soft keyboard / assistive technology | NOT RUN |
| Mobile execution / pairing / Working Copy / model inference | NOT IMPLEMENTED |
| Independent review / release / merge / deploy | NOT AUTHORIZED / NOT DONE |

No local build/test execution is inferred from the historical M0 or desktop report. Hosted results, failed attempts and corrected commits will be appended only after inspection of the actual run and its published counts. Green unit/browser-fixture tests do not establish real-device or authenticated host execution.
