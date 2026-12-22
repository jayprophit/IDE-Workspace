# Aetherius ONE — IDE target: VS Code-class editor with built-in AI models

**Recorded:** 2026-12-22 · **Status:** TARGET + gap list (not a completion claim)
Owner direction: the IDE is the interface for Aetherius ONE — it should work like VS Code and like an agentic IDE (Google Antigravity style) with built-in AI models and an assistant window (photoreal 3D, Genesis Human). Execution/tools are owned by **Agent-Bridge**; harness/policy/evidence by **Pi-Agent**.

## 1. What the current IDE actually has (verified in code, 2026-12-22)

| Capability | Current state |
|---|---|
| Backend | `bridge.ts` talks only to Agent-Bridge: `GET /v1/runtime`, `/v1/models`, `/v1/health`; terminal sessions (`/v1/terminal/sessions`, exec, cancel); workspace file tree/read/write/create/delete/rename/search; git status; tasks; supervisor API (`/api/v1/supervisor/*` proxy). |
| Model awareness | `ModelCenter` displays live Bridge model inventory + health (provider, runtime, quantisation, params, context, load state, capabilities, benchmarks). No model is bundled in the IDE. |
| Modes | Chat / Code(Work) / Team modes with layout presets; honest disconnected states ("backend: disconnected", "model: no model connected"). |
| Editor | `src/components/CodeEditor.tsx` is a **`<textarea>`** with tab indentation, Ctrl/Cmd+S save, line/column counter. No syntax highlighting, no language server, no multi-tab/split, no inline AI edits. |
| Assistant | `src/genesis-ui` is a **labelled placeholder** (`data-live="false"`): no 3D, no voice, no lip-sync. |
| Tests / CI | Vitest tests green on `master` (`15691f27`), including the Bridge integration job against a live Agent-Bridge on loopback. |

## 2. Target feature set

### VS Code-class editor
- Real editor engine: **Monaco Editor** or **CodeMirror 6** (decision pending a lockfile install — see §4), with syntax highlighting for the languages in `Pi-Agent/docs/TOOLCHAIN_AND_LANGUAGE_MATRIX.md`.
- Tabs, split panes, breadcrumbs, find/replace, command palette, keybindings (Ctrl/Cmd+S/P/F, etc.), minimap (optional).
- File explorer bound to the real workspace via Agent-Bridge; create/rename/delete; search across files; git status/diff panel; terminal pane bound to Agent-Bridge terminal sessions (already endpoints exist).
- Problems panel fed by real diagnostics (typescript/pyright/etc. when installed; otherwise honest "language server not installed").

### Antigravity-style agentic AI
- **Agent chat** with the selected model, where the agent proposes multi-file edits that appear as a reviewable diff and are applied through Agent-Bridge (`write_workspace_file` etc.) only after approval — never silent writes.
- **Task/plan panel**: agent plan → steps → tool calls (via Agent-Bridge), checkpoints and rollback (Pi-Agent harness evidence/checkpoints).
- **Model hub**: built-in model list from Agent-Bridge's ModelRouter (local Ollama, Genesis-Model when served via `/v1`, or approved providers). Model picker, capability badges, context/quantisation, health — ModelCenter already reads this.
- **Inline AI**: explain/fix/refactor selection, inline completion, test generation — all routed to Agent-Bridge `/v1` (no model calls from the renderer itself).
- **Agents/Teams**: sub-agent runs and their results surfaced in the Team mode; approvals queued for the owner.
- **3D assistant window**: a resizable/dockable assistant panel rendering the real Genesis Human avatar (Three.js/WebGL), driven by Agent-Bridge's verified avatar stream + TTS/STT (voice input → agent; agent output → speech + lip-sync). Until the real avatar binds, the panel stays honestly labelled (current placeholder rules apply).

### Built-in AI models
- No model is compiled into the IDE. "Built-in" = bundled install path: on first run the IDE sets up **Ollama** (local) and **Agent-Bridge** (runtime), downloads one recommended small model (`local_1m…` Genesis checkpoint or a small Ollama model), and shows it in ModelCenter. Offline by default; cloud providers only when the owner configures them.
- Genesis-Model serves `/v1/chat/completions` + `/v1/agent` and can be registered as a provider in Agent-Bridge.

## 3. Gap list → work packages

| ID | Package | Depends on |
|---|---|---|
| IDE-1 | Replace CodeEditor with Monaco/CodeMirror; keep save via Bridge; add tests | lockfile install (§4) |
| IDE-2 | Multi-tab + split panes + explorer commands + find/replace | IDE-1 |
| IDE-3 | Agent chat panel: streamed tokens via Bridge, tool approvals, apply-diff preview + apply through Bridge | Bridge `/v1` chat/agent endpoints |
| IDE-4 | Inline AI actions (explain/fix/refactor/complete) using Bridge | IDE-1, IDE-3 |
| IDE-5 | Problems/diagnostics + git diff view + terminal pane wired to existing endpoints | IDE-2 / Bridge |
| IDE-6 | Real 3D assistant panel (Genesis Human avatar + voice + lip-sync) | Genesis Human + Agent-Bridge avatar stream |
| IDE-7 | First-run setup wizard: Ollama + Agent-Bridge + one small local model, all checks honest | Bridge |
| IDE-8 | Desktop packaging (Tauri) + signed installers | owner signing keys |

## 4. Constraint note

Adding Monaco/CodeMirror (or any npm dependency) requires updating `workspace/app/package-lock.json`. That needs `npm install` on Linux/macOS/Windows (GitHub Actions runner or the owner's VPS/Crabbox box) — **not the iPad**. Until then the editor stays the documented textarea and no dependency is hand-edited into the lockfile.

## 5. Honesty rules kept

- The IDE never fabricates a connected backend, selected model, running agent, or passing verification.
- Unavailable capabilities are shown as unavailable with the named missing piece, not as fake UI.
- All tool execution and workspace writes go through Agent-Bridge and appear in its audit log.
