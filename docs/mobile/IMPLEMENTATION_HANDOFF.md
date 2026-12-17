# Pi implementation handoff — Aetherius Mobile Agent (M0 → M1)

## Mission
Add a **real mobile-first UI and safe device-capability layer** to the existing `jayprophit/IDE-Workspace` application. Preserve Genesis and Agent-Bridge as the distinct native agent / execution authorities. Follow the public, lawful evidence-driven REA method and Craft Anything Study → Build → Check → Ready process without copying third-party proprietary code or assets.

## Source files
- `AETHERIUS_MOBILE_AGENT_V1.md` — architectural proposal and 20 feature IDs.
- `MOBILE_AGENT_CAPABILITIES.json` — versioned feature/adapter status; all `PROPOSED`, not implemented.
- Read and reconcile IDE `README.md`, `build.yaml`, `workspace/app/src/App.tsx`, `workspace/app/src/bridge.ts`, `workspace/app/src/workspace/`, existing tests and Aetherius-OS manifest before changing code.
- Keep `jayprophit/Genesis` PR #2 untouched and separate from this feature branch.

## Work order
1. Inspect the current remote `IDE-Workspace` default branch and existing mobile-responsive code. Verify SHA and uncommitted changes; avoid rebuilding existing terminal/file/Git/session components.
2. Create `feature/mobile-agent-foundation` from the current IDE default branch (if absent). Never use `master` for new development commits. Record parent SHA and remote status.
3. Add the M0 proposal and machine-readable manifest at `docs/mobile/AETHERIUS_MOBILE_AGENT_V1.md` and `docs/mobile/MOBILE_AGENT_CAPABILITIES.json`. Reconcile status fields with actual code; only change to IMPLEMENTED when proven.
4. Implement a bounded **M1 mobile-first vertical slice** in `workspace/app`. Reuse Bridge APIs: responsive session/workspace navigation, project/file viewer, terminal/task area with real connection/unsupported state, Git status, and a Study → Build → Check → Ready evidence panel. Be explicit that no new on-device shell has been created yet.
5. Add a versioned TypeScript capability interface and adapter selection for `android-app`, `android-termux-opt-in`, `ios-ipados-sandbox`, `remote-bridge`, `offline`. Start with runtime capability negotiation and honest disabled states; don't fake Android/iOS APIs in browser code.
6. Add tests for 360/390/768/1024 widths, visible keyboard/accessibility labels, unsupported/no-backend behavior, no unauthorized terminal calls, no secrets, all status transitions, and desktop regression.
7. Run available `npm` build, type-check, Vitest and Bridge integration tests; label NOT RUN where unavailable on the iPad. Avoid reinstalling tracked dependency trees or committing `node_modules`. Do not claim device coverage without real-device tests.
8. Preserve source, tests and results on the feature branch in GitHub with descriptive commits; confirm SHA and hashes remotely; no merge or deploy. If credential/connection is missing, prepare a patch/import via Working Copy; report exactly what did not push.
9. Present M2 Android Termux integration plan, M3 iOS/iPad plan and security gates as separate later phases. Do not add a direct remote unauthenticated Genesis server endpoint.

## Security constraints
Use the existing Aetherius IDE → Agent-Bridge policy boundary. Never trust model-supplied `owner_authorized`, arbitrary shell commands, ad hoc file paths, or unverified provider free access. No blanket filesystem or microphone permissions. Commands need host validation and explicit per-action approval. Note Genesis Phase 3H F01–F06 and do not treat a green UI suite as proof of trusted execution. Android Termux permission integration is optional; Apple devices must use supported sandbox APIs / Working Copy handoff.

## Completion report
Return actual changed files/SHAs, test matrix, implemented vs proposed features, limitations, GitHub branch + commit URL (only if remote verified), and smallest next milestone. If no actual changes were pushed, say so clearly.
