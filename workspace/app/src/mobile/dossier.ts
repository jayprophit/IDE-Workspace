/** Manual research dossier. These gates do not attest execution or grant permissions. */
export type CheckStatus = 'NOT_RUN' | 'PASS' | 'FAIL' | 'BLOCKED' | 'CANCELLED';
export interface FeatureDossier {
  schema_version: '1.0.0'; feature_id: string; target_version: string;
  source_url: string; source_license: string; observed_behavior: string; hypotheses: string;
  implementation_notes: string; test_plan: string; measured_results: string;
  evidence_url: string; commit_sha: string; check_status: CheckStatus;
  security_risks: string; open_gaps: string; reviewer_acknowledged: boolean;
}
export function publicEvidenceUrl(value: string): boolean {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password && !url.search && !!url.hostname; } catch { return false; }
}
export function dossierProgress(d: FeatureDossier) {
  const study = /^MBL-(00[1-9]|01[0-9]|020)$/.test(d.feature_id) && !!d.target_version.trim() && publicEvidenceUrl(d.source_url) && !!d.source_license.trim() && !!d.observed_behavior.trim();
  const built = study && !!d.implementation_notes.trim() && !!d.test_plan.trim() && !!d.security_risks.trim();
  const tested = built && d.check_status === 'PASS' && !!d.measured_results.trim() && /^[a-f0-9]{40}$/.test(d.commit_sha) && publicEvidenceUrl(d.evidence_url);
  const ready = tested && !d.open_gaps.trim() && d.reviewer_acknowledged;
  return { stage: ready ? 'Ready' : built ? 'Check' : study ? 'Build' : 'Study', study, built, tested, ready, independently_verified: false as const, provenance: 'user-reported; not independently verified' as const };
}
export function newDossier(): FeatureDossier {
  return {
    schema_version: '1.0.0', feature_id: 'MBL-008', target_version: 'IDE-Workspace M1 candidate',
    source_url: 'https://github.com/jayprophit/IDE-Workspace/blob/feature/mobile-agent-foundation/docs/mobile/AETHERIUS_MOBILE_AGENT_V1.md',
    source_license: 'Owner-supplied requirements; independent code, no third-party assets.',
    observed_behavior: 'Existing IDE controllers expose Bridge-backed files, Git status, terminal history and session inspection, with disconnected states.',
    hypotheses: 'A narrow navigation layer can reuse these controllers without duplicating execution state.',
    implementation_notes: '', test_plan: 'Check 360/390/768/1024 widths, keyboard labels, disconnected and denial paths, and desktop regression.',
    measured_results: '', evidence_url: '', commit_sha: '', check_status: 'NOT_RUN',
    security_risks: 'UI availability is not host authorization; native adapters, pairing, isolation and resource limits need separate proof.',
    open_gaps: 'Native adapters and physical-device checks are not implemented.', reviewer_acknowledged: false,
  };
}
/** Explicit, local-only export. Never persisted, uploaded or copied to the clipboard automatically. */
export function exportDossier(dossier: FeatureDossier): string {
  return JSON.stringify({ ...dossier, assessment: dossierProgress(dossier), release_authorized: false, execution_authorized: false }, null, 2);
}
