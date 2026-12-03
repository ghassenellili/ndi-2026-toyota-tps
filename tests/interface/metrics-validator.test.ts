import { describe, expect, it } from 'vitest';
import { ZodError } from 'zod';
import { parseInspectionMetricsPayload } from '../../src/interface/metrics-validator.js';

describe('Interface — parseInspectionMetricsPayload (Poka-Yoke)', () => {
  it('parses and trims a valid raw payload', () => {
    const parsed = parseInspectionMetricsPayload({
      lineName: '  x-mind-line  ',
      commitSha: '  abc9999  ',
      coveragePercent: 100,
      lintWarnings: 0,
      vulnerabilities: 0,
      secretsDetected: 0,
    });

    expect(parsed).toEqual({
      lineName: 'x-mind-line',
      commitSha: 'abc9999',
      coveragePercent: 100,
      lintWarnings: 0,
      vulnerabilities: 0,
      secretsDetected: 0,
    });
  });

  it('rejects malformed or out-of-range payloads with ZodError', () => {
    expect(() =>
      parseInspectionMetricsPayload({
        lineName: '',
        commitSha: 'abc',
        coveragePercent: 120,
        lintWarnings: -1,
        vulnerabilities: 0,
        secretsDetected: 0,
      }),
    ).toThrow(ZodError);

    expect(() => parseInspectionMetricsPayload(null)).toThrow(ZodError);
  });
});
