import { describe, expect, it } from 'vitest';
import {
  DEFAULT_QUALITY_THRESHOLDS,
  evaluateQualityGate,
  validateMetrics,
  validateThresholds,
  type InspectionMetrics,
  type QualityThresholds,
} from '../../src/domain/quality-gate.js';

describe('Domain — Quality Gate (Jidoka / Andon)', () => {
  const validMetrics: InspectionMetrics = {
    lineName: 'tmmf-main-line',
    commitSha: 'a1b2c3d',
    coveragePercent: 100,
    lintWarnings: 0,
    vulnerabilities: 0,
    secretsDetected: 0,
  };

  const validMetadata = {
    id: 'insp-001',
    timestamp: '2026-12-02T22:00:00.000Z',
  };

  describe('validateThresholds', () => {
    it('accepts DEFAULT_QUALITY_THRESHOLDS without throwing', () => {
      expect(() => {
        validateThresholds(DEFAULT_QUALITY_THRESHOLDS);
      }).not.toThrow();
    });

    it('rejects coverage thresholds outside [0, 100]', () => {
      const negative: QualityThresholds = {
        ...DEFAULT_QUALITY_THRESHOLDS,
        minCoveragePercent: -1,
      };
      const aboveHundred: QualityThresholds = {
        ...DEFAULT_QUALITY_THRESHOLDS,
        minCoveragePercent: 101,
      };
      const notFinite: QualityThresholds = {
        ...DEFAULT_QUALITY_THRESHOLDS,
        minCoveragePercent: Number.NaN,
      };

      expect(() => {
        validateThresholds(negative);
      }).toThrow(RangeError);
      expect(() => {
        validateThresholds(aboveHundred);
      }).toThrow(RangeError);
      expect(() => {
        validateThresholds(notFinite);
      }).toThrow(RangeError);
    });

    it('rejects negative or non-integer maxLintWarnings and maxVulnerabilities', () => {
      expect(() => {
        validateThresholds({
          ...DEFAULT_QUALITY_THRESHOLDS,
          maxLintWarnings: -1,
        });
      }).toThrow(RangeError);

      expect(() => {
        validateThresholds({
          ...DEFAULT_QUALITY_THRESHOLDS,
          maxVulnerabilities: 1.5,
        });
      }).toThrow(RangeError);
    });
  });

  describe('validateMetrics', () => {
    it('rejects empty lineName or commitSha', () => {
      expect(() => {
        validateMetrics({ ...validMetrics, lineName: '   ' });
      }).toThrow(RangeError);

      expect(() => {
        validateMetrics({ ...validMetrics, commitSha: '' });
      }).toThrow(RangeError);
    });

    it('rejects invalid coveragePercent or negative counters', () => {
      expect(() => {
        validateMetrics({ ...validMetrics, coveragePercent: 120 });
      }).toThrow(RangeError);

      expect(() => {
        validateMetrics({ ...validMetrics, lintWarnings: -1 });
      }).toThrow(RangeError);

      expect(() => {
        validateMetrics({ ...validMetrics, vulnerabilities: -2 });
      }).toThrow(RangeError);

      expect(() => {
        validateMetrics({ ...validMetrics, secretsDetected: 0.5 });
      }).toThrow(RangeError);
    });
  });

  describe('evaluateQualityGate', () => {
    it('returns GREEN with empty reasons when all checks pass', () => {
      const report = evaluateQualityGate(
        {
          ...validMetrics,
          lineName: '  tmmf-main-line  ',
          commitSha: '  a1b2c3d  ',
        },
        DEFAULT_QUALITY_THRESHOLDS,
        { id: ' insp-001 ', timestamp: ' 2026-12-02T22:00:00.000Z ' },
      );

      expect(report.status).toBe('GREEN');
      expect(report.reasons).toEqual([]);
      expect(report.lineName).toBe('tmmf-main-line');
      expect(report.commitSha).toBe('a1b2c3d');
      expect(report.id).toBe('insp-001');
    });

    it('triggers ANDON_STOP with every violation reason when checks fail', () => {
      const failingMetrics: InspectionMetrics = {
        lineName: 'tmmf-main-line',
        commitSha: 'bad0001',
        coveragePercent: 65,
        lintWarnings: 2,
        vulnerabilities: 1,
        secretsDetected: 1,
      };

      const report = evaluateQualityGate(
        failingMetrics,
        DEFAULT_QUALITY_THRESHOLDS,
        validMetadata,
      );

      expect(report.status).toBe('ANDON_STOP');
      expect(report.reasons).toHaveLength(4);
      expect(report.reasons[0]).toContain('Exposed secrets detected: 1');
      expect(report.reasons[1]).toContain('Lint warnings (2)');
      expect(report.reasons[2]).toContain('Code coverage (65%)');
      expect(report.reasons[3]).toContain('Security vulnerabilities (1)');
    });

    it('rejects empty metadata id or timestamp', () => {
      expect(() =>
        evaluateQualityGate(validMetrics, DEFAULT_QUALITY_THRESHOLDS, {
          id: '',
          timestamp: validMetadata.timestamp,
        }),
      ).toThrow(RangeError);

      expect(() =>
        evaluateQualityGate(validMetrics, DEFAULT_QUALITY_THRESHOLDS, {
          id: validMetadata.id,
          timestamp: '   ',
        }),
      ).toThrow(RangeError);
    });
  });
});
