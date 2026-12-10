import { afterEach, describe, expect, it } from 'vitest';
import { BRIDGE_READY, BRIDGE_REQUEST, requestBridgeInfo } from '@/src/moodle/bridge';

const info = { sesskey: 'abc', wwwroot: 'https://ugvle.ucsc.cmb.ac.lk', sessionTimeout: 28800 };
const answer = () =>
  document.dispatchEvent(new CustomEvent(BRIDGE_READY, { detail: JSON.stringify(info) }));

describe('requestBridgeInfo', () => {
  afterEach(() => document.removeEventListener(BRIDGE_REQUEST, answer));

  it('gets the config from the main-world bridge', async () => {
    document.addEventListener(BRIDGE_REQUEST, answer);
    await expect(requestBridgeInfo(document, 50)).resolves.toEqual(info);
  });

  it('accepts a bridge that announces itself after the request', async () => {
    const pending = requestBridgeInfo(document, 200);
    setTimeout(answer, 10);
    await expect(pending).resolves.toEqual(info);
  });

  it('falls back to the DOM when the bridge is silent', async () => {
    document.body.innerHTML = '<input type="hidden" name="sesskey" value="dom-key">';
    await expect(requestBridgeInfo(document, 10)).resolves.toMatchObject({ sesskey: 'dom-key' });
  });
});
