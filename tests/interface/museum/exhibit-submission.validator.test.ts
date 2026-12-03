import { describe, expect, it } from 'vitest';
import { ZodError } from 'zod';
import { parseVisitorExhibitSubmission } from '../../../src/interface/museum/exhibit-submission.validator.js';

describe('Interface Museum — parseVisitorExhibitSubmission (Poka-Yoke)', () => {
  it('validates and deduplicates a valid visitor exhibit submission', () => {
    const parsed = parseVisitorExhibitSubmission({
      id: '  ex-2042-clean-air  ',
      title: '  Villes Zéro Particules Fines  ',
      year: 2042,
      hall: 'HEALTH_LIFE',
      durationType: 'PERMANENT',
      isUnusualCollection: false,
      summary: '  Mobilité douce généralisée dans 1 200 villes.  ',
      impactMetric: '  Espérance de vie +2,4 ans  ',
      estimatedMinutes: 10,
      accessibility: ['EASY_TO_READ_FALC', 'EASY_TO_READ_FALC'],
    });

    expect(parsed.id).toBe('ex-2042-clean-air');
    expect(parsed.accessibility).toEqual(['EASY_TO_READ_FALC']);
  });

  it('rejects invalid hall, out-of-range year, or empty accessibility array', () => {
    expect(() =>
      parseVisitorExhibitSubmission({
        id: 'bad',
        title: 'Bad',
        year: 1999,
        hall: 'UNKNOWN_HALL',
        durationType: 'PERMANENT',
        isUnusualCollection: false,
        summary: 'Test',
        impactMetric: 'Test',
        estimatedMinutes: 10,
        accessibility: [],
      }),
    ).toThrow(ZodError);
  });
});
