import { describe, expect, it } from 'vitest';
import { AndonController } from '../../src/interface/andon-controller.js';
import { InMemoryInspectionRepository } from '../../src/services/in-memory-inspection.repository.js';
import { KaizenInspectionService } from '../../src/services/kaizen-inspection.service.js';

describe('Interface — AndonController', () => {
  const createController = (): AndonController => {
    const repository = new InMemoryInspectionRepository();
    const service = new KaizenInspectionService({
      repository,
      generateId: () => 'fixed-id',
      nowIso: () => '2026-12-02T23:00:00.000Z',
    });
    return new AndonController(service);
  };

  it('returns exitCode 0 and a GREEN banner when Quality Gate passes', () => {
    const controller = createController();
    const response = controller.handleInspection({
      lineName: 'tmmf-main-line',
      commitSha: '7777777',
      coveragePercent: 100,
      lintWarnings: 0,
      vulnerabilities: 0,
      secretsDetected: 0,
    });

    expect(response.exitCode).toBe(0);
    expect(response.banner).toContain('[GREEN] Line "tmmf-main-line"');
    expect(response.banner).toContain('Compliance: 100%');
    expect(response.report.status).toBe('GREEN');
  });

  it('returns exitCode 1 and an ANDON_STOP banner listing violations when Quality Gate fails', () => {
    const controller = createController();
    const response = controller.handleInspection({
      lineName: 'tmmf-main-line',
      commitSha: '9999999',
      coveragePercent: 50,
      lintWarnings: 1,
      vulnerabilities: 0,
      secretsDetected: 0,
    });

    expect(response.exitCode).toBe(1);
    expect(response.banner).toContain('[ANDON_STOP] Line "tmmf-main-line"');
    expect(response.banner).toContain('Lint warnings (1)');
    expect(response.banner).toContain('Code coverage (50%)');
    expect(response.report.status).toBe('ANDON_STOP');
  });
});
