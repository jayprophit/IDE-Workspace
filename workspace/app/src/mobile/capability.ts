/** UI diagnostics only. A capability snapshot is NEVER execution authority. */
export const MOBILE_SCHEMA = '1.0.0' as const;
export const MOBILE_MODES = ['android-app', 'android-termux-opt-in', 'ios-ipados-sandbox', 'remote-bridge', 'offline'] as const;
export type MobileMode = typeof MOBILE_MODES[number];
export type AvailabilityStatus = 'invalid-contract' | 'not-implemented' | 'unavailable' | 'opt-in-required' | 'not-connected' | 'pairing-required' | 'capability-unavailable' | 'requestable';
export interface MobileEndpointSnapshot {
  schema_version: typeof MOBILE_SCHEMA;
  mode: MobileMode;
  implementation: 'not-implemented' | 'implemented';
  connected: boolean;
  authenticated: boolean;
  optedIn: boolean;
  availableCapabilities: readonly string[];
  platform: 'android' | 'ios-ipados' | 'any';
  transport: 'none' | 'platform' | 'paired-tls';
  executionLocation: 'device' | 'remote' | 'none';
  supportedToolSchemas: readonly string[];
  workspaceScope: string | null;
  evidenceStatus: 'not-run' | 'tested';
}
export interface MobileAvailability { status: AvailabilityStatus; canRequest: boolean; reason: string }
export const MOBILE_EXECUTION_REASON = 'UNSUPPORTED — no authenticated mobile execution adapter is installed. No command was sent. Host validation and per-action approval are required.';

/** Strict fail-closed decoder for a future host handshake, not a handshake itself. */
export function parseMobileSnapshot(value: unknown): MobileEndpointSnapshot | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  const keys = ['schema_version', 'mode', 'implementation', 'connected', 'authenticated', 'optedIn', 'availableCapabilities', 'platform', 'transport', 'executionLocation', 'supportedToolSchemas', 'workspaceScope', 'evidenceStatus'];
  if (Object.keys(v).length !== keys.length || Object.keys(v).some(k => !keys.includes(k)) || !['implementation', 'platform', 'transport', 'executionLocation', 'evidenceStatus'].every(k => typeof v[k] === 'string')) return null;
  const strings = (x: unknown): x is string[] => Array.isArray(x) && x.length <= 64 && x.every(s => typeof s === 'string' && s.length > 0 && s.length <= 160) && new Set(x).size === x.length;
  if (v.schema_version !== MOBILE_SCHEMA || !MOBILE_MODES.includes(v.mode as MobileMode) ||
      !['implemented', 'not-implemented'].includes(String(v.implementation)) ||
      !['connected', 'authenticated', 'optedIn'].every(k => typeof v[k] === 'boolean') ||
      !strings(v.availableCapabilities) || !strings(v.supportedToolSchemas) ||
      !['android', 'ios-ipados', 'any'].includes(String(v.platform)) ||
      !['none', 'platform', 'paired-tls'].includes(String(v.transport)) ||
      !['device', 'remote', 'none'].includes(String(v.executionLocation)) ||
      !['not-run', 'tested'].includes(String(v.evidenceStatus)) ||
      !(v.workspaceScope === null || (typeof v.workspaceScope === 'string' && v.workspaceScope.length > 0 && v.workspaceScope.length <= 256))) return null;
  const mode = v.mode as MobileMode;
  if (mode === 'offline' && (v.executionLocation !== 'none' || v.transport !== 'none' || (v.availableCapabilities as string[]).length)) return null;
  if (mode === 'remote-bridge' && (v.transport !== 'paired-tls' || v.executionLocation !== 'remote')) return null;
  if ((mode === 'android-app' || mode === 'android-termux-opt-in') && (v.platform !== 'android' || v.transport !== 'platform' || v.executionLocation !== 'device')) return null;
  if (mode === 'ios-ipados-sandbox' && (v.platform !== 'ios-ipados' || v.transport !== 'platform' || v.executionLocation !== 'device')) return null;
  return { ...v, availableCapabilities: [...v.availableCapabilities as string[]], supportedToolSchemas: [...v.supportedToolSchemas as string[]] } as unknown as MobileEndpointSnapshot;
}
export function describeMobileCapability(value: unknown, capabilityId: string): MobileAvailability {
  const answer = (status: AvailabilityStatus, reason: string): MobileAvailability => ({ status, canRequest: status === 'requestable', reason });
  if (value == null) return answer('not-implemented', MOBILE_EXECUTION_REASON);
  const endpoint = parseMobileSnapshot(value);
  if (!endpoint) return answer('invalid-contract', 'Unknown or malformed capability contract. Requests are disabled.');
  if (endpoint.mode === 'offline') return answer('unavailable', 'Offline drafts cannot execute tools.');
  if (endpoint.implementation !== 'implemented') return answer('not-implemented', MOBILE_EXECUTION_REASON);
  if (endpoint.mode === 'android-termux-opt-in' && !endpoint.optedIn) return answer('opt-in-required', 'Termux requires explicit device permission and opt-in.');
  if (!endpoint.connected) return answer('not-connected', 'Execution host is not connected.');
  if (!endpoint.authenticated) return answer('pairing-required', 'Authenticated, scoped host identity is required on every execution adapter.');
  if (endpoint.evidenceStatus !== 'tested' || !endpoint.workspaceScope || !capabilityId || !endpoint.availableCapabilities.includes(capabilityId)) return answer('capability-unavailable', 'No tested, scoped capability was advertised by the host.');
  return answer('requestable', 'UI may request only; host authorization and single-use per-action approval are still mandatory.');
}

/** Deliberately offers no execute() method. Browser code does not invent native APIs. */
export function selectMobileAdapter(mode: MobileMode): { getCapabilities(): MobileEndpointSnapshot } {
  const offline = mode === 'offline';
  const remote = mode === 'remote-bridge';
  return { getCapabilities: () => ({
    schema_version: MOBILE_SCHEMA, mode, implementation: offline ? 'implemented' : 'not-implemented',
    connected: false, authenticated: false, optedIn: false, availableCapabilities: [],
    platform: mode.startsWith('android') ? 'android' : mode === 'ios-ipados-sandbox' ? 'ios-ipados' : 'any',
    transport: offline ? 'none' : remote ? 'paired-tls' : 'platform',
    executionLocation: offline ? 'none' : remote ? 'remote' : 'device',
    supportedToolSchemas: [], workspaceScope: null, evidenceStatus: 'not-run',
  }) };
}
