import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { uiStorageKey, serializeUiState, createInitialChatLayout, createInitialWorkLayout } from '../workspace/state';
const mocks = vi.hoisted(() => ({ status: vi.fn(), create: vi.fn(), exec: vi.fn(), session: vi.fn(), list: vi.fn(), read: vi.fn(), write: vi.fn(), git: vi.fn(), newEntry: vi.fn(), deleteEntry: vi.fn(), renameEntry: vi.fn(), sessions: vi.fn() }));
vi.mock('../bridge', async original => ({ ...await original<typeof import('../bridge')>(), fetchBridgeStatus: mocks.status, createTerminalSession: mocks.create, execTerminal: mocks.exec, fetchTerminalSession: mocks.session, listWorkspace: mocks.list, readWorkspaceFile: mocks.read, writeWorkspaceFile: mocks.write, gitWorkspace: mocks.git, createWorkspaceEntry: mocks.newEntry, deleteWorkspaceEntry: mocks.deleteEntry, renameWorkspaceEntry: mocks.renameEntry }));
vi.mock('../inspection', () => ({ fetchInspectionSessions: mocks.sessions, fetchInspectionEvents: vi.fn(async () => ({ ok: true, data: [], error: '' })) }));
const offline = { connected: false, baseUrl: 'http://127.0.0.1:8471', health: 'UNKNOWN', runtime: null, models: [], error: 'fixture disconnected', agentBridgeVersion: '', ideVersion: '', versionCompatible: false };
const width = (n: number) => Object.defineProperty(window, 'innerWidth', { value: n, configurable: true });
function textFile(name: string, text: string) { const file = new File([text], name, { type: 'text/plain' }); Object.defineProperty(file, 'text', { value: async () => text }); return file; }
beforeEach(() => {
  vi.clearAllMocks(); window.localStorage.clear(); window.history.replaceState(null, '', '/?mobile=1'); width(390);
  (window as unknown as Record<string, unknown>).__BRIDGE_POLL_MS__ = 600000;
  mocks.status.mockResolvedValue(offline); mocks.create.mockResolvedValue({ session_id: 'fixture-terminal', cwd: 'fixture-project', history: [] });
  mocks.session.mockResolvedValue({ session_id: 'fixture-terminal', cwd: 'fixture-project', history: [] });
  mocks.exec.mockResolvedValue({}); mocks.list.mockResolvedValue({ ok: true, entries: [{ name: 'fixture.ts', dir: false }] });
  mocks.read.mockResolvedValue({ ok: true, content: 'const before = 1;' }); mocks.git.mockResolvedValue({ ok: true, branch: 'fixture-branch', head: 'a'.repeat(40) });
  mocks.sessions.mockResolvedValue({ ok: true, data: [], error: '' });
});
afterEach(() => { window.history.replaceState(null, '', '/'); width(1024); delete (window as unknown as Record<string, unknown>).__BRIDGE_POLL_MS__; vi.restoreAllMocks(); });
async function mount() { render(<App />); await waitFor(() => expect(mocks.status).toHaveBeenCalled()); }
describe('integrated mobile slice (mocked Bridge, not device execution)', () => {
  it.each([360, 390, 768, 1024])('routes the same workspace at %ipx with labelled keyboard controls and no command/session creation', async n => {
    width(n); await mount(); expect(screen.getByTestId('shell-root').getAttribute('data-mobile-view')).toBe('true');
    for (const label of ['Project', 'Editor', 'Console', 'Versioning', 'Sessions', 'Study']) {
      const button = screen.getByRole('button', { name: `Mobile ${label}` }); button.focus(); expect(document.activeElement).toBe(button); fireEvent.click(button);
    }
    fireEvent.click(screen.getByRole('button', { name: 'Mobile Console' }));
    fireEvent.change(screen.getByTestId('terminal-input'), { target: { value: 'must never be submitted' } });
    fireEvent.keyDown(screen.getByTestId('terminal-input'), { key: 'Enter' });
    expect((screen.getByTestId('terminal-send') as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId('terminal-error').textContent).toContain('UNSUPPORTED'); expect(mocks.exec).not.toHaveBeenCalled(); expect(mocks.create).not.toHaveBeenCalled();
  });
  it('selecting every advertised target changes diagnostics only, not host authority or network', async () => {
    await mount(); const requests = mocks.status.mock.calls.length;
    for (const mode of ['android-app', 'android-termux-opt-in', 'ios-ipados-sandbox', 'remote-bridge', 'offline']) fireEvent.change(screen.getByLabelText('Mobile execution target'), { target: { value: mode } });
    expect(mocks.status.mock.calls.length).toBe(requests); expect(mocks.exec).not.toHaveBeenCalled(); expect(mocks.create).not.toHaveBeenCalled();
  });
  it('uses existing real-binding workspace/read/Git controller paths; mobile writes remain disabled', async () => {
    await mount(); fireEvent.change(screen.getByTestId('explorer-root'), { target: { value: 'fixture-project' } }); fireEvent.click(screen.getByTestId('explorer-list'));
    await waitFor(() => expect(screen.getByTestId('file-fixture.ts')).toBeTruthy()); fireEvent.click(screen.getByTestId('file-fixture.ts'));
    await waitFor(() => expect((screen.getByTestId('code-view') as HTMLTextAreaElement).value).toBe('const before = 1;'));
    expect(mocks.read).toHaveBeenCalledWith('http://127.0.0.1:8471', 'fixture-project', 'fixture.ts');
    fireEvent.change(screen.getByTestId('code-view'), { target: { value: 'const after = 2;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Mobile Editor' })); expect(screen.getByTestId('mobile-diff-before').textContent).toBe('const before = 1;'); expect(screen.getByTestId('mobile-diff-after').textContent).toBe('const after = 2;');
    expect((screen.getByTestId('editor-save') as HTMLButtonElement).disabled).toBe(true); expect((screen.getByTestId('new-entry-btn') as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByTestId('editor-save')); fireEvent.click(screen.getByTestId('rename-fixture.ts')); fireEvent.click(screen.getByTestId('delete-fixture.ts'));
    expect(mocks.write).not.toHaveBeenCalled(); expect(mocks.newEntry).not.toHaveBeenCalled(); expect(mocks.deleteEntry).not.toHaveBeenCalled(); expect(mocks.renameEntry).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('git-refresh')); await waitFor(() => expect(mocks.git).toHaveBeenCalledWith('http://127.0.0.1:8471', 'fixture-project', 'status'));
    fireEvent.click(screen.getByRole('button', { name: 'Mobile Versioning' })); expect(screen.getByTestId('mobile-git-status').textContent).toContain('fixture-branch');
  });
  it('imports an explicitly selected local draft without any host write and preserves it across navigation', async () => {
    await mount(); fireEvent.change(screen.getByLabelText('Import local text document'), { target: { files: [textFile('fixture.txt', 'local draft')] } });
    await waitFor(() => expect((screen.getByTestId('code-view') as HTMLTextAreaElement).value).toBe('local draft'));
    fireEvent.change(screen.getByTestId('code-view'), { target: { value: 'edited draft' } }); fireEvent.click(screen.getByRole('button', { name: 'Mobile Study' })); fireEvent.click(screen.getByRole('button', { name: 'Mobile Editor' }));
    expect((screen.getByTestId('code-view') as HTMLTextAreaElement).value).toBe('edited draft'); expect(mocks.write).not.toHaveBeenCalled(); expect(mocks.read).not.toHaveBeenCalled();
  });
  it('does not discard unsaved drafts when import replacement is declined', async () => {
    await mount(); fireEvent.change(screen.getByLabelText('Import local text document'), { target: { files: [textFile('first.txt', 'first')] } });
    await waitFor(() => expect(screen.getByTestId('open-file').textContent).toContain('first.txt')); fireEvent.change(screen.getByTestId('code-view'), { target: { value: 'keep edits' } });
    vi.spyOn(window, 'confirm').mockReturnValue(false); fireEvent.click(screen.getByRole('button', { name: 'Mobile Project' }));
    fireEvent.change(screen.getByLabelText('Import local text document'), { target: { files: [textFile('second.txt', 'replace')] } });
    expect((screen.getByTestId('code-view') as HTMLTextAreaElement).value).toBe('keep edits');
  });
  it.each([['binary.txt', 'a\0b'], ['large.txt', 'a'.repeat(1048577)]])('rejects unsupported local document %s', async (name, text) => {
    await mount(); fireEvent.change(screen.getByLabelText('Import local text document'), { target: { files: [textFile(name, text)] } }); await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy()); expect(screen.getByTestId('open-file').textContent).toBe('no file open'); expect(mocks.write).not.toHaveBeenCalled();
  });
  it('reuses session inspection without invoking the task/approval runtime', async () => {
    mocks.status.mockResolvedValue({ ...offline, connected: true, error: '' }); await mount(); fireEvent.click(screen.getByRole('button', { name: 'Mobile Sessions' }));
    fireEvent.click(screen.getByTestId('inspector-sessions-refresh')); await waitFor(() => expect(mocks.sessions).toHaveBeenCalledWith('http://127.0.0.1:8471'));
    expect(mocks.exec).not.toHaveBeenCalled(); expect(mocks.create).not.toHaveBeenCalled();
  });
  it('does not overwrite saved desktop layout preferences while navigating mobile panels', async () => {
    const key = uiStorageKey('workspace/app');
    const work = createInitialWorkLayout(); work.sidebar.width = 420;
    const previous = serializeUiState('chat', createInitialChatLayout(), work); window.localStorage.setItem(key, previous);
    await mount();
    fireEvent.click(screen.getByRole('button', { name: 'Mobile Sessions' })); fireEvent.click(screen.getByRole('button', { name: 'Mobile Study' }));
    expect(window.localStorage.getItem(key)).toBe(previous);
  });
  it('keeps the existing desktop terminal binding intact outside mobile mode', async () => {
    width(1440); window.history.replaceState(null, '', '/'); await mount(); await waitFor(() => expect(mocks.create).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId('shell-root').getAttribute('data-mobile-view')).toBe('false');
    fireEvent.click(screen.getByTestId('dock-toggle')); fireEvent.change(screen.getByTestId('terminal-input'), { target: { value: 'fixture command' } }); fireEvent.click(screen.getByTestId('terminal-send'));
    await waitFor(() => expect(mocks.exec).toHaveBeenCalledWith('http://127.0.0.1:8471', 'fixture-terminal', 'fixture command', 'user'));
  });
});
