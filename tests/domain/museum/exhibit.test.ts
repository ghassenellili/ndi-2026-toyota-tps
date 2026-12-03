import { describe, expect, it } from 'vitest';
import {
  MAX_MUSEUM_YEAR,
  MIN_MUSEUM_YEAR,
  validateExhibit,
  type HumanityExhibit,
} from '../../../src/domain/museum/exhibit.js';

describe('Domain Museum — validateExhibit (2006–2046)', () => {
  const validExhibit: HumanityExhibit = {
    id: '  ex-2032-ocean  ',
    title: '  Grande Régénération des Récifs Coralliens  ',
    year: 2032,
    hall: 'CLIMATE_ENERGY',
    durationType: 'PERMANENT',
    isUnusualCollection: false,
    summary: '  Restauration bio-acoustique mondiale des récifs.  ',
    impactMetric: '  +45% de biodiversité récifale mesurée en 2046  ',
    estimatedMinutes: 12,
    accessibility: [
      'AUDIO_DESCRIPTION',
      'EASY_TO_READ_FALC',
      'AUDIO_DESCRIPTION',
    ],
  };

  it('normalizes text fields and deduplicates accessibility features', () => {
    const normalized = validateExhibit(validExhibit);

    expect(normalized.id).toBe('ex-2032-ocean');
    expect(normalized.title).toBe(
      'Grande Régénération des Récifs Coralliens',
    );
    expect(normalized.summary).toBe(
      'Restauration bio-acoustique mondiale des récifs.',
    );
    expect(normalized.impactMetric).toBe(
      '+45% de biodiversité récifale mesurée en 2046',
    );
    expect(normalized.accessibility).toEqual([
      'AUDIO_DESCRIPTION',
      'EASY_TO_READ_FALC',
    ]);
  });

  it('accepts boundary years 2006 and 2046 and rejects out-of-range years', () => {
    expect(
      validateExhibit({ ...validExhibit, year: MIN_MUSEUM_YEAR }).year,
    ).toBe(2006);
    expect(
      validateExhibit({ ...validExhibit, year: MAX_MUSEUM_YEAR }).year,
    ).toBe(2046);

    expect(() => validateExhibit({ ...validExhibit, year: 2005 })).toThrow(
      RangeError,
    );
    expect(() => validateExhibit({ ...validExhibit, year: 2047 })).toThrow(
      RangeError,
    );
    expect(() => validateExhibit({ ...validExhibit, year: 2026.5 })).toThrow(
      RangeError,
    );
  });

  it('rejects empty strings, non-positive minutes, or missing accessibility', () => {
    expect(() => validateExhibit({ ...validExhibit, id: '   ' })).toThrow(
      RangeError,
    );
    expect(() => validateExhibit({ ...validExhibit, title: '' })).toThrow(
      RangeError,
    );
    expect(() =>
      validateExhibit({ ...validExhibit, estimatedMinutes: 0 }),
    ).toThrow(RangeError);
    expect(() =>
      validateExhibit({ ...validExhibit, accessibility: [] }),
    ).toThrow(RangeError);
  });
});
