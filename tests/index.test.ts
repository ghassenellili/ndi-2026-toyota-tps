import { describe, expect, it } from 'vitest';
import {
  AndonController,
  createTpsQualityLine,
  DEFAULT_QUALITY_THRESHOLDS,
} from '../src/index.js';

describe('Public Entrypoint — createTpsQualityLine', () => {
  it('wires Domain, Services, and Interface layers end-to-end', () => {
    const controller = createTpsQualityLine({
      NODE_ENV: 'test',
      TPS_LINE_NAME: 'tmmf-e2e-line',
      TPS_MIN_COVERAGE_PERCENT: String(
        DEFAULT_QUALITY_THRESHOLDS.minCoveragePercent,
      ),
    });

    expect(controller).toBeInstanceOf(AndonController);

    const result = controller.handleInspection({
      lineName: 'tmmf-e2e-line',
      commitSha: 'e2e0001',
      coveragePercent: 100,
      lintWarnings: 0,
      vulnerabilities: 0,
      secretsDetected: 0,
    });

    expect(result.exitCode).toBe(0);
    expect(result.summary.totalInspections).toBe(1);
  });

  it('supports default process.env wiring without arguments', () => {
    const controller = createTpsQualityLine();
    expect(controller).toBeInstanceOf(AndonController);
  });
});
