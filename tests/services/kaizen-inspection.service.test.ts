import { describe, expect, it } from 'vitest';
import { InMemoryInspectionRepository } from '../../src/services/in-memory-inspection.repository.js';
import { KaizenInspectionService } from '../../src/services/kaizen-inspection.service.js';

describe('Services — KaizenInspectionService', () => {
  it('inspects commits using default generators and thresholds', () => {
    const repository = new InMemoryInspectionRepository();
    const service = new KaizenInspectionService({ repository });

    const report = service.inspectCommit({
      lineName: 'tmmf-main-line',
      commitSha: '111aaaa',
      coveragePercent: 95,
      lintWarnings: 0,
      vulnerabilities: 0,
      secretsDetected: 0,
    });

    expect(report.status).toBe('GREEN');
    expect(report.id.length).toBeGreaterThan(0);
    expect(report.timestamp).toContain('T');
    expect(repository.findAll()).toHaveLength(1);
  });

  it('returns clean baseline Kaizen summary when no inspections exist', () => {
    const repository = new InMemoryInspectionRepository();
    const service = new KaizenInspectionService({ repository });

    expect(service.getKaizenSummary()).toEqual({
      totalInspections: 0,
      greenCount: 0,
      andonStopCount: 0,
      complianceRatePercent: 100,
      averageCoveragePercent: 0,
    });
  });

  it('computes accurate global and per-line Kaizen metrics with custom dependencies', () => {
    const repository = new InMemoryInspectionRepository();
    let sequence = 0;
    const service = new KaizenInspectionService({
      repository,
      thresholds: {
        minCoveragePercent: 90,
        maxLintWarnings: 0,
        maxVulnerabilities: 0,
      },
      generateId: () => `id-${String(++sequence)}`,
      nowIso: () => '2026-12-02T23:00:00.000Z',
    });

    service.inspectCommit({
      lineName: 'line-alpha',
      commitSha: 'c000001',
      coveragePercent: 100,
      lintWarnings: 0,
      vulnerabilities: 0,
      secretsDetected: 0,
    });
    service.inspectCommit({
      lineName: 'line-alpha',
      commitSha: 'c000002',
      coveragePercent: 85,
      lintWarnings: 0,
      vulnerabilities: 0,
      secretsDetected: 0,
    });
    service.inspectCommit({
      lineName: 'line-beta',
      commitSha: 'c000003',
      coveragePercent: 95,
      lintWarnings: 0,
      vulnerabilities: 0,
      secretsDetected: 0,
    });

    expect(service.getKaizenSummary()).toEqual({
      totalInspections: 3,
      greenCount: 2,
      andonStopCount: 1,
      complianceRatePercent: 66.67,
      averageCoveragePercent: 93.33,
    });

    expect(service.getKaizenSummary('line-alpha')).toEqual({
      totalInspections: 2,
      greenCount: 1,
      andonStopCount: 1,
      complianceRatePercent: 50,
      averageCoveragePercent: 92.5,
    });
  });
});
