import { describe, expect, it } from 'vitest';
import { dossierProgress, exportDossier, newDossier, publicEvidenceUrl, type FeatureDossier } from './dossier';
const candidate = (): FeatureDossier => ({ ...newDossier(), implementation_notes: 'Independent implementation', measured_results: 'Actual assertion counts and limits recorded here', evidence_url: 'https://github.com/example/project/actions/runs/123', commit_sha: 'a'.repeat(40), check_status: 'PASS', open_gaps: '', reviewer_acknowledged: true });
describe('manual evidence gates', () => {
  it('starts with explicit NOT_RUN and unimplemented device gaps', () => { const d = newDossier(); expect(d.check_status).toBe('NOT_RUN'); expect(dossierProgress(d).stage).toBe('Build'); expect(dossierProgress(d).tested).toBe(false); });
  it('Study needs provenance/license/observations', () => expect(dossierProgress({ ...newDossier(), source_license: '' }).stage).toBe('Study'));
  it('Build leads to Check, not Ready', () => expect(dossierProgress({ ...newDossier(), implementation_notes: 'candidate' }).stage).toBe('Check'));
  it.each(['NOT_RUN', 'FAIL', 'BLOCKED', 'CANCELLED'] as const)('%s blocks Ready', status => expect(dossierProgress({ ...candidate(), check_status: status }).ready).toBe(false));
  it.each(['', 'abc', 'A'.repeat(40)])('invalid commit %s cannot be tested evidence', sha => expect(dossierProgress({ ...candidate(), commit_sha: sha }).tested).toBe(false));
  it('PASS alone is not enough', () => expect(dossierProgress({ ...candidate(), evidence_url: '' }).ready).toBe(false));
  it('any open gap blocks Ready', () => expect(dossierProgress({ ...candidate(), open_gaps: 'device check missing' }).ready).toBe(false));
  it('review acknowledgement is distinct from host approval', () => {
    expect(dossierProgress({ ...candidate(), reviewer_acknowledged: false }).ready).toBe(false);
    const result = dossierProgress(candidate()); expect(result.stage).toBe('Ready'); expect(result.independently_verified).toBe(false);
    const data = JSON.parse(exportDossier(candidate())); expect(data.execution_authorized).toBe(false); expect(data.release_authorized).toBe(false); expect(data.assessment.provenance).toMatch(/user-reported/);
  });
  it.each(['javascript:alert(1)', 'http://example.test/evidence', 'https://user:password@example.test/evidence', 'https://example.test/?token=do-not-store', 'not a URL'])('rejects unsafe/private-style source URLs: %s', url => expect(publicEvidenceUrl(url)).toBe(false));
  it('accepts a public HTTPS evidence permalink without fetching it', () => expect(publicEvidenceUrl('https://github.com/example/project/commit/abc')).toBe(true));
});
