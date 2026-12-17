import { useState } from 'react';
import { MOBILE_MODES, describeMobileCapability, selectMobileAdapter, type MobileMode } from './capability';
import { dossierProgress, exportDossier, newDossier, type FeatureDossier, type CheckStatus } from './dossier';
import './mobile.css';

export type MobileSurface = 'project' | 'editor' | 'terminal' | 'git' | 'sessions' | 'study';
export interface MobileFoundationProps {
  surface: MobileSurface;
  onSurfaceChange(surface: MobileSurface): void;
  connected: boolean;
  connectionError: string;
  /** A source-backed Git response from the EXISTING controller; never invented. */
  gitInfo: string;
  onRefreshGit(): void;
  originalText: string;
  editorText: string;
  selectedFile: string;
  onImportFile(file: File): Promise<void>;
  onExportDraft(): void;
}
const PANELS: [MobileSurface, string][] = [['project', 'Project'], ['editor', 'Editor'], ['terminal', 'Console'], ['git', 'Versioning'], ['sessions', 'Sessions'], ['study', 'Study']];
const fields: [keyof FeatureDossier, string][] = [
  ['feature_id', 'Feature ID'], ['target_version', 'Target/version'], ['source_url', 'Source URL (public HTTPS, no credentials/query)'],
  ['source_license', 'Source/license and permission'], ['observed_behavior', 'Observed facts'], ['hypotheses', 'Hypotheses (not verified facts)'],
  ['implementation_notes', 'Independent implementation notes'], ['test_plan', 'Test plan'], ['measured_results', 'Measured results (user-reported)'],
  ['evidence_url', 'Check evidence URL'], ['commit_sha', 'Exact code commit SHA (40 lowercase hex)'], ['security_risks', 'Security risks'], ['open_gaps', 'Open gaps (block Ready)'],
];

export function MobileFoundation(p: MobileFoundationProps) {
  const [mode, setMode] = useState<MobileMode>('offline');
  const [dossier, setDossier] = useState(newDossier);
  const [exported, setExported] = useState('');
  const [importError, setImportError] = useState('');
  const availability = describeMobileCapability(selectMobileAdapter(mode).getCapabilities(), 'MBL-005');
  const progress = dossierProgress(dossier);
  return <>
    <section className="mobile-diagnostics" aria-label="Mobile capability diagnostics" data-testid="mobile-diagnostics">
      <strong>Aetherius · Mobile foundation</strong>
      <div role="status" data-testid="mobile-connection">{p.connected ? 'Bridge reachable — mobile execution identity not negotiated.' : 'Bridge not connected.'} {p.connectionError}</div>
      <label>Execution target (diagnostics only)
        <select aria-label="Mobile execution target" value={mode} onChange={e => setMode(e.target.value as MobileMode)}>
          {MOBILE_MODES.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </label>
      <div data-testid="mobile-execution-status">{availability.status}: {availability.reason}</div>
      <small>No native shell or model runtime was installed. Choosing a target neither pairs a host nor grants authority.</small>
    </section>
    {p.surface === 'project' && <section className="mobile-card" aria-label="Local document import">
      <label>Open a text document as an in-memory draft (max 1 MiB)
        <input type="file" aria-label="Import local text document" accept="text/*,.ts,.tsx,.py,.json,.md,.css,.html" onChange={e => {
          const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; setImportError('');
          if (file) void p.onImportFile(file).catch(error => setImportError(error instanceof Error ? error.message : 'Document import failed.'));
        }} />
      </label>
      <p>No project-wide permission, native filesystem access or automatic upload. Drafts disappear on reload; export before leaving.</p>
      {importError && <p role="alert">{importError}</p>}
    </section>}
    {p.surface === 'editor' && <section className="mobile-card" aria-label="Draft diff preview">
      <h2>Review draft · {p.selectedFile || 'no file selected'}</h2>
      <p>Read-only comparison, limited to 32 KiB per side. No patch is applied to a host.</p>
      <div className="mobile-diff"><div><h3>Before</h3><pre data-testid="mobile-diff-before">{p.originalText.slice(0, 32768)}</pre></div><div><h3>Draft</h3><pre data-testid="mobile-diff-after">{p.editorText.slice(0, 32768)}</pre></div></div>
      <button className="btn" disabled={!p.selectedFile} onClick={p.onExportDraft}>Export draft locally</button>
    </section>}
    {p.surface === 'terminal' && <section className="mobile-card" aria-label="Mobile console safety">
      <h2>Console · UNSUPPORTED</h2>
      <p>Existing Bridge history is read-only here. Command preview, scoped approval, bounded execution and cancellation await a tested adapter. No command can be submitted from this mobile surface.</p>
      <button disabled>Request execution (adapter unavailable)</button>
      <button disabled>Cancel mobile task (no mobile task)</button>
    </section>}
    {p.surface === 'git' && <section className="mobile-card" aria-label="Mobile Git status">
      <h2>Git · existing Bridge status</h2>
      <button className="btn" disabled={!p.connected} onClick={p.onRefreshGit}>Refresh Git status</button>
      <pre data-testid="mobile-git-status">{p.gitInfo || 'NOT RUN — choose a workspace root in Project, then request status.'}</pre>
      <p>Branch/commit data appears only if the Bridge returns it. Native Git, Working Copy handoff, stage/commit/push and PR actions are not implemented in M1.</p>
      <button disabled>Push (adapter and explicit approval required)</button>
    </section>}
    {p.surface === 'study' && <section className="mobile-card" aria-label="Feature evidence dossier">
      <h2>Study → Build → Check → Ready</h2>
      <p data-testid="mobile-evidence-stage">{progress.stage} · {progress.provenance}</p>
      <p>Ready means review-ready only, never release or execution approval. Build/test flags are user-reported, not independently verified.</p>
      {fields.map(([key, label]) => <label key={key}>{label}<textarea aria-label={label} value={String(dossier[key])} maxLength={8192} rows={2} onChange={e => { setDossier(d => ({ ...d, [key]: e.target.value, reviewer_acknowledged: false })); setExported(''); }} /></label>)}
      <label>Check outcome (manual evidence)
        <select aria-label="Check outcome (manual evidence)" value={dossier.check_status} onChange={e => { setDossier(d => ({ ...d, check_status: e.target.value as CheckStatus, reviewer_acknowledged: false })); setExported(''); }}>
          {(['NOT_RUN', 'PASS', 'FAIL', 'BLOCKED', 'CANCELLED'] as const).map(s => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label><input type="checkbox" checked={dossier.reviewer_acknowledged} onChange={e => { setDossier(d => ({ ...d, reviewer_acknowledged: e.target.checked })); setExported(''); }} /> I reviewed this exact evidence; this is not host execution authorization.</label>
      <p>No secrets or private paths. Notes remain in memory only; nothing is auto-saved, sent, or committed.</p>
      <button className="btn" onClick={() => setExported(exportDossier(dossier))}>Prepare local evidence export</button>
      {exported && <label>Evidence JSON — copy/save deliberately<textarea aria-label="Evidence JSON export" readOnly rows={12} value={exported} /></label>}
    </section>}
    <nav className="mobile-nav" aria-label="Mobile workspace navigation">{PANELS.map(([surface, label]) => <button key={surface} aria-label={`Mobile ${label}`} aria-pressed={p.surface === surface} onClick={() => p.onSurfaceChange(surface)}>{label}</button>)}</nav>
  </>;
}
