# M0 pure capability contract prototype — verification

This is a **separate unintegrated TypeScript prototype** for the Aetherius Mobile Agent UI's honest capability labels. It does not run commands, enforce execution authorization, speak to Termux, or provide a native mobile app.

- Source: `prototype/capability.ts`
- Test: `prototype/capability.node.test.mjs`
- Actual local environment: Node v22.16.0, TypeScript 5.8.3.
- Executed: `node --experimental-strip-types --test prototype/capability.node.test.mjs` → **8 PASS, 0 FAIL, 0 SKIP**.
- Executed: `tsc --noEmit --strict --target ES2022 --module ESNext prototype/capability.ts` → **PASS**.
- No IDE-Workspace suite, Bridge integration, Android or Apple device was tested in this handoff.
- The current GitHub connection returned `403 Resource not accessible by integration` for branch creation. Nothing from this package was pushed to the repository. Import through Pi/Working Copy on a **new IDE feature branch**, review and rerun existing tests before treating as integrated.

Design rule: UI `canRequest` is never an execution permit; real host policy must authenticate and authorize every tool request.
