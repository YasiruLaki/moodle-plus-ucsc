import { describe, expect, it } from 'vitest';
import { EXAM_EXCLUDES } from '@/src/adapter/ugvle';
import { buildRegistrations } from '@/src/registration';
import { DEFAULT_SETTINGS } from '@/src/settings';

describe('buildRegistrations', () => {
  it('registers nothing when the kill switch is off', () => {
    expect(buildRegistrations({ ...DEFAULT_SETTINGS, enabled: false })).toEqual([]);
  });

  it('runs the early script at document_start and the router at idle', () => {
    const regs = buildRegistrations(DEFAULT_SETTINGS);
    expect(regs.map((r) => [r.id, r.runAt])).toEqual([
      ['vle-early', 'document_start'],
      ['vle-bridge', 'document_idle'],
      ['vle-main', 'document_idle'],
      ['vle-dashboard', 'document_idle'],
      ['vle-chips', 'document_idle'],
      ['vle-files', 'document_idle'],
    ]);
  });

  it('runs only the bridge in the page world', () => {
    const regs = buildRegistrations(DEFAULT_SETTINGS);
    expect(regs.filter((r) => r.world === 'MAIN').map((r) => r.id)).toEqual(['vle-bridge']);
  });

  it('keeps every script off quiz attempts', () => {
    for (const reg of buildRegistrations(DEFAULT_SETTINGS)) {
      expect(reg.excludeMatches).toEqual(EXAM_EXCLUDES);
    }
  });
});
