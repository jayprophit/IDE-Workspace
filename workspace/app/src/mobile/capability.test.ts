import { describe, expect, it } from 'vitest';
import { MOBILE_MODES, describeMobileCapability, parseMobileSnapshot, selectMobileAdapter, type MobileMode } from './capability';
const live = (mode: MobileMode = 'remote-bridge') => ({ ...selectMobileAdapter(mode).getCapabilities(), implementation: 'implemented' as const, connected: true, authenticated: true, optedIn: true, availableCapabilities: ['MBL-005'], workspaceScope: 'fixture-project', evidenceStatus: 'tested' as const });
describe('mobile availability is not execution authority', () => {
  it.each(MOBILE_MODES)('%s is honestly non-executing in M1', mode => {
    const adapter = selectMobileAdapter(mode);
    expect(describeMobileCapability(adapter.getCapabilities(), 'MBL-005').canRequest).toBe(false);
    expect('execute' in adapter).toBe(false);
  });
  it.each([null, undefined])('absent adapter fails closed (%s)', value => expect(describeMobileCapability(value, 'MBL-005').status).toBe('not-implemented'));
  it('only a validated, tested, scoped snapshot can offer a request, never permission', () => {
    const result = describeMobileCapability(live(), 'MBL-005');
    expect(result.status).toBe('requestable'); expect(result.reason).toMatch(/host authorization.*per-action approval/);
  });
  it.each(['android-app', 'android-termux-opt-in', 'ios-ipados-sandbox', 'remote-bridge'] as const)('%s requires host authentication, including native modes', mode => {
    expect(describeMobileCapability({ ...live(mode), authenticated: false }, 'MBL-005').status).toBe('pairing-required');
  });
  it('requires Termux opt-in', () => expect(describeMobileCapability({ ...live('android-termux-opt-in'), optedIn: false }, 'MBL-005').status).toBe('opt-in-required'));
  it('requires connection', () => expect(describeMobileCapability({ ...live(), connected: false }, 'MBL-005').status).toBe('not-connected'));
  it('never treats an untested scope as a capability', () => expect(describeMobileCapability({ ...live(), evidenceStatus: 'not-run' }, 'MBL-005').status).toBe('capability-unavailable'));
  it('requires a scope', () => expect(describeMobileCapability({ ...live(), workspaceScope: null }, 'MBL-005').canRequest).toBe(false));
  it('requires an advertised capability', () => expect(describeMobileCapability(live(), 'unknown').canRequest).toBe(false));
  it('offline never executes', () => expect(describeMobileCapability(selectMobileAdapter('offline').getCapabilities(), 'MBL-005').status).toBe('unavailable'));
  it.each([
    { schema_version: '2.0.0' }, { mode: 'made-up' }, { connected: 'true' }, { authenticated: 1 }, { optedIn: null },
    { availableCapabilities: ['MBL-005', 'MBL-005'] }, { availableCapabilities: [''] }, { availableCapabilities: [7] },
    { supportedToolSchemas: new Array(65).fill('x') }, { transport: 'http' }, { executionLocation: 'device' },
    { platform: 'linux' }, { workspaceScope: '' }, { evidenceStatus: 'claimed' }, { owner_authorized: true },
  ])('malformed/unknown contracts fail closed: %j', mutation => {
    const value = { ...live(), ...mutation }; expect(parseMobileSnapshot(value)).toBeNull(); expect(describeMobileCapability(value, 'MBL-005').canRequest).toBe(false);
  });
  it('copies capability arrays so later caller mutation cannot rewrite the parsed snapshot', () => {
    const value = live(); const parsed = parseMobileSnapshot(value)!; value.availableCapabilities.push('other'); expect(parsed.availableCapabilities).toEqual(['MBL-005']);
  });
});
