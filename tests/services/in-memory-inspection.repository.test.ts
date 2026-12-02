import { describe, expect, it } from 'vitest';
import type { InspectionReport } from '../../src/domain/quality-gate.js';
import { InMemoryInspectionRepository } from '../../src/services/in-memory-inspection.repository.js';

describe('Services — InMemoryInspectionRepository', () => {
  const createSampleReport = (
    id: string,
    lineName: string,
  ): InspectionReport => ({
    id,
    timestamp: '2026-12-02T22:00:00.000Z',
    lineName,
    commitSha: 'abc1234',
    status: 'GREEN',
    reasons: [],
    metrics: {
      lineName,
      commitSha: 'abc1234',
      coveragePercent: 100,
      lintWarnings: 0,
      vulnerabilities: 0,
      secretsDetected: 0,
    },
  });

  it('saves reports immutably and returns defensive copies', () => {
    const repository = new InMemoryInspectionRepository();
    const reasons = ['Initial warning'];
    const report: InspectionReport = {
      ...createSampleReport('insp-1', 'line-a'),
      status: 'ANDON_STOP',
      reasons,
    };

    repository.save(report);
    reasons.push('External mutation');

    const stored = repository.findAll();
    expect(stored).toHaveLength(1);
    expect(stored[0]?.reasons).toEqual(['Initial warning']);
  });

  it('filters stored reports by normalized line name', () => {
    const repository = new InMemoryInspectionRepository();
    repository.save(createSampleReport('insp-1', 'line-a'));
    repository.save(createSampleReport('insp-2', 'line-b'));
    repository.save(createSampleReport('insp-3', 'line-a'));

    const lineAReports = repository.findByLine('  line-a  ');
    expect(lineAReports).toHaveLength(2);
    expect(lineAReports.map((item) => item.id)).toEqual(['insp-1', 'insp-3']);
  });
});
