/** Aetherius Mobile Agent: pure UI availability contract, NOT an authorization mechanism.
 * Proposal prototype M0. Do not use it to grant actual tool execution. */
export type MobileMode =
  | 'android-app'
  | 'android-termux'
  | 'ios-ipados-app'
  | 'remote-bridge'
  | 'offline';

export type AvailabilityStatus =
  | 'not-implemented'
  | 'unavailable'
  | 'not-connected'
  | 'pairing-required'
  | 'opt-in-required'
  | 'capability-unavailable'
  | 'requestable';

export interface MobileEndpointSnapshot {
  readonly mode: MobileMode;
  readonly implementation: 'not-implemented' | 'implemented';
  readonly connected: boolean;
  readonly authenticated: boolean;
  readonly optedIn: boolean;
  /** Host-advertised feature IDs, not claims from a model or UI. */
  readonly availableCapabilities: readonly string[];
}

export interface MobileAvailability {
  readonly status: AvailabilityStatus;
  /** UI may offer an execution REQUEST; the real host policy must still deny/approve. */
  readonly canRequest: boolean;
  readonly reason: string;
}

export function describeMobileCapability(
  endpoint: MobileEndpointSnapshot | null | undefined,
  capabilityId: string,
): MobileAvailability {
  const answer = (status: AvailabilityStatus, reason: string): MobileAvailability => ({
    status,
    canRequest: status === 'requestable',
    reason,
  });
  if (!endpoint || endpoint.implementation === 'not-implemented') {
    return answer('not-implemented', 'No tested mobile execution adapter is installed.');
  }
  if (endpoint.mode === 'offline') {
    return answer('unavailable', 'Offline mode cannot run execution tools.');
  }
  if (endpoint.mode === 'android-termux' && !endpoint.optedIn) {
    return answer('opt-in-required', 'Termux integration requires an explicit device opt-in.');
  }
  if (!endpoint.connected) {
    return answer('not-connected', 'Execution host is not connected.');
  }
  if (endpoint.mode === 'remote-bridge' && !endpoint.authenticated) {
    return answer('pairing-required', 'Remote Bridge must be authenticated and paired.');
  }
  if (typeof capabilityId !== 'string' || capabilityId.length === 0 ||
      !endpoint.availableCapabilities.includes(capabilityId)) {
    return answer('capability-unavailable', 'The host has not advertised this capability.');
  }
  return answer('requestable', 'The host advertises this capability; host authorization is still mandatory.');
}
