# Aetherius Mobile Foundation


## Mobile foundation (feature branch, M1 partial — integration blocked)

Open `/?mobile=1` or select **Mobile layout**; <=760px uses the mobile presentation automatically. This reuses the existing workspace/editor/Git/session controllers. Explicit browser text imports are in-memory drafts only; export before reload. Mobile host writes and command execution are disabled pending a tested authenticated adapter. No native Android/iOS app, local shell/model, paired remote worker, Working Copy integration or release is claimed. Desktop layout preferences are not rewritten by mobile panel navigation.

See [scope, security boundary and next milestones](M1_IMPLEMENTATION.md), [current feature/adapter states](MOBILE_AGENT_CAPABILITIES.json), and [actual verification evidence](M1_VERIFICATION.md). The original specification and prototype are preserved under `docs/mobile/`. Nothing here integrates Genesis PR #2 or authorizes a merge/deploy.

Hosted frontend checks pass; the real Bridge gate is **42 PASS / 6 FAIL**, so M1 is not fully verified or release-ready. See [sanitized evidence](M1_CI_EVIDENCE.json).
