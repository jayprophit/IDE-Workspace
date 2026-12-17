import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeMobileCapability } from './capability.ts';

const endpoint = (overrides = {}) => ({
  mode: 'android-app', implementation: 'implemented', connected: true,
  authenticated: false, optedIn: false, availableCapabilities: ['MBL-005'],
  ...overrides,
});

test('no host never fabricates availability', () => {
  assert.equal(describeMobileCapability(null, 'MBL-005').status, 'not-implemented');
  assert.equal(describeMobileCapability(null, 'MBL-005').canRequest, false);
});
test('proposed adapter cannot execute', () => {
  assert.equal(describeMobileCapability(endpoint({ implementation: 'not-implemented' }), 'MBL-005').canRequest, false);
});
test('offline cannot advertise execution', () => {
  assert.equal(describeMobileCapability(endpoint({ mode: 'offline' }), 'MBL-005').canRequest, false);
});
test('Termux requires explicit opt-in', () => {
  assert.equal(describeMobileCapability(endpoint({ mode: 'android-termux' }), 'MBL-005').status, 'opt-in-required');
});
test('remote pairing required', () => {
  assert.equal(describeMobileCapability(endpoint({ mode: 'remote-bridge' }), 'MBL-005').status, 'pairing-required');
});
test('disconnected host cannot be requested', () => {
  assert.equal(describeMobileCapability(endpoint({ connected: false }), 'MBL-005').canRequest, false);
});
test('unknown capability cannot be requested', () => {
  assert.equal(describeMobileCapability(endpoint(), 'unknown').canRequest, false);
});
test('available state is only a UI request, not host authorization', () => {
  const r = describeMobileCapability(endpoint(), 'MBL-005');
  assert.equal(r.status, 'requestable');
  assert.match(r.reason, /host authorization is still mandatory/i);
});
