import { describe, expect, it } from 'vitest';
import { runDemoSession } from '../../src/interface/demo-session.js';

describe('Interface — runDemoSession', () => {
  it('runs a full TPS inspection demo with custom environment', () => {
    const output = runDemoSession({
      NODE_ENV: 'test',
      TPS_LINE_NAME: 'x-mind-factory',
      TPS_MIN_COVERAGE_PERCENT: '90',
    });

    expect(output).toContain('[GREEN] Line "x-mind-factory" (xmind01)');
    expect(output).toContain('Compliance: 100%');
    expect(output).toContain('Avg Coverage: 100%');
  });

  it('runs cleanly with default process.env', () => {
    const output = runDemoSession();
    expect(output).toContain('[GREEN]');
  });
});
