import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MobileFoundation, type MobileFoundationProps } from './MobileFoundation';
const props = (changes: Partial<MobileFoundationProps> = {}): MobileFoundationProps => ({ surface: 'project', onSurfaceChange: vi.fn(), connected: false, connectionError: '', gitInfo: '', onRefreshGit: vi.fn(), originalText: '', editorText: '', selectedFile: '', onImportFile: vi.fn(async () => {}), onExportDraft: vi.fn(), ...changes });
describe('mobile presentation, no backend invented', () => {
  it('has labelled keyboard navigation for all six surfaces', () => {
    const p = props(); render(<MobileFoundation {...p} />);
    for (const label of ['Project', 'Editor', 'Console', 'Versioning', 'Sessions', 'Study']) expect(screen.getByRole('button', { name: `Mobile ${label}` })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Mobile Editor' })); expect(p.onSurfaceChange).toHaveBeenCalledWith('editor');
  });
  it('does not reinterpret a reachable legacy Bridge as authenticated mobile execution', () => {
    render(<MobileFoundation {...props({ connected: true })} />); expect(screen.getByTestId('mobile-connection').textContent).toContain('identity not negotiated');
    fireEvent.change(screen.getByLabelText('Mobile execution target'), { target: { value: 'remote-bridge' } });
    expect(screen.getByTestId('mobile-execution-status').textContent).toContain('not-implemented');
  });
  it('uses real disconnected state and disabled Git without manufacturing rows', () => {
    render(<MobileFoundation {...props({ surface: 'git', connectionError: 'HTTP 429' })} />);
    expect(screen.getByTestId('mobile-connection').textContent).toContain('HTTP 429');
    expect((screen.getByRole('button', { name: 'Refresh Git status' }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId('mobile-git-status').textContent).toContain('NOT RUN');
  });
  it('bounds and escapes comparison output', () => {
    render(<MobileFoundation {...props({ surface: 'editor', selectedFile: 'fixture.txt', originalText: '<script>x</script>', editorText: 'a'.repeat(40000) })} />);
    expect(screen.getByTestId('mobile-diff-before').textContent).toBe('<script>x</script>'); expect(screen.getByTestId('mobile-diff-before').querySelector('script')).toBeNull(); expect(screen.getByTestId('mobile-diff-after').textContent?.length).toBe(32768);
  });
  it('does not run tasks or claim cancellation support', () => {
    render(<MobileFoundation {...props({ surface: 'terminal' })} />);
    expect((screen.getByRole('button', { name: /Request execution/ }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: /Cancel mobile task/ }) as HTMLButtonElement).disabled).toBe(true);
  });
  it('notes remain local and exported outcomes cannot grant authority', () => {
    const storage = vi.spyOn(Storage.prototype, 'setItem'); render(<MobileFoundation {...props({ surface: 'study' })} />);
    fireEvent.change(screen.getByLabelText('Independent implementation notes'), { target: { value: 'candidate implementation' } });
    fireEvent.click(screen.getByRole('button', { name: 'Prepare local evidence export' }));
    const data = JSON.parse((screen.getByLabelText('Evidence JSON export') as HTMLTextAreaElement).value);
    expect(data.check_status).toBe('NOT_RUN'); expect(data.execution_authorized).toBe(false); expect(data.assessment.ready).toBe(false); expect(storage).not.toHaveBeenCalled(); storage.mockRestore();
  });
});
