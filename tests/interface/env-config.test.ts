import { describe, expect, it } from 'vitest';
import { DEFAULT_QUALITY_THRESHOLDS } from '../../src/domain/quality-gate.js';
import { loadEnvironmentConfig } from '../../src/interface/env-config.js';

describe('Interface — loadEnvironmentConfig', () => {
  it('returns safe defaults when environment dictionary is empty', () => {
    const config = loadEnvironmentConfig({});

    expect(config).toEqual({
      nodeEnv: 'development',
      defaultLineName: 'tmmf-main-line',
      thresholds: DEFAULT_QUALITY_THRESHOLDS,
    });
  });

  it('loads process.env by default without throwing', () => {
    const config = loadEnvironmentConfig();
    expect(config.defaultLineName.length).toBeGreaterThan(0);
  });

  it('parses explicit environment values and falls back on unknown NODE_ENV or blank strings', () => {
    const prodConfig = loadEnvironmentConfig({
      NODE_ENV: 'production',
      TPS_LINE_NAME: '  kaizen-line-2  ',
      TPS_MIN_COVERAGE_PERCENT: '95',
      TPS_MAX_LINT_WARNINGS: '0',
      TPS_MAX_VULNERABILITIES: '0',
    });

    expect(prodConfig).toEqual({
      nodeEnv: 'production',
      defaultLineName: 'kaizen-line-2',
      thresholds: {
        minCoveragePercent: 95,
        maxLintWarnings: 0,
        maxVulnerabilities: 0,
      },
    });

    const fallbackConfig = loadEnvironmentConfig({
      NODE_ENV: 'staging',
      TPS_LINE_NAME: '   ',
      TPS_MIN_COVERAGE_PERCENT: '   ',
    });

    expect(fallbackConfig.nodeEnv).toBe('development');
    expect(fallbackConfig.defaultLineName).toBe('tmmf-main-line');
    expect(fallbackConfig.thresholds.minCoveragePercent).toBe(
      DEFAULT_QUALITY_THRESHOLDS.minCoveragePercent,
    );
  });

  it('throws RangeError when numeric environment variable is malformed or out of bounds', () => {
    expect(() =>
      loadEnvironmentConfig({ TPS_MIN_COVERAGE_PERCENT: 'not-a-number' }),
    ).toThrow(RangeError);

    expect(() =>
      loadEnvironmentConfig({ TPS_MIN_COVERAGE_PERCENT: '150' }),
    ).toThrow(RangeError);
  });
});
