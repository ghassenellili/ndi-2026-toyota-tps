import { describe, expect, it } from 'vitest';
import { CURATED_2046_EXHIBITS } from '../../../src/services/museum/museum-curator.service.js';
import { searchMuseumExhibits } from '../../../src/services/museum/museum-search.service.js';

describe('Services Museum — searchMuseumExhibits', () => {
  it('returns all exhibits sorted chronologically when no criteria are supplied', () => {
    const results = searchMuseumExhibits(CURATED_2046_EXHIBITS);

    expect(results).toHaveLength(5);
    expect(results[0]?.year).toBe(2015);
    expect(results.at(-1)?.year).toBe(2046);
  });

  it('filters by query, hall, durationType, unusualOnly, and year bounds', () => {
    const queryMatch = searchMuseumExhibits(CURATED_2046_EXHIBITS, {
      query: '  solaire  ',
      hall: 'CLIMATE_ENERGY',
      durationType: 'PERMANENT',
    });
    expect(queryMatch.map((item) => item.id)).toEqual(['ex-2015-paris-accord']);

    const unusualInRange = searchMuseumExhibits(CURATED_2046_EXHIBITS, {
      unusualOnly: true,
      yearFrom: 2025,
      yearTo: 2035,
    });
    expect(unusualInRange.map((item) => item.id)).toEqual([
      'ex-2029-unusual-charger-babel',
    ]);

    const hallAndDurationOnly = searchMuseumExhibits(CURATED_2046_EXHIBITS, {
      hall: 'SOLIDARITY_RIGHTS',
      durationType: 'PERMANENT',
    });
    expect(hallAndDurationOnly.map((item) => item.id)).toEqual([
      'ex-2034-high-seas-sanctuary',
    ]);

    const climateEphemeralOnly = searchMuseumExhibits(CURATED_2046_EXHIBITS, {
      hall: 'CLIMATE_ENERGY',
      durationType: 'EPHEMERAL',
    });
    expect(climateEphemeralOnly).toHaveLength(0);
  });

  it('uses id tie-breaker for same-year exhibits and rejects invalid year ranges', () => {
    const baseExhibit = {
      title: 'Réussite Parallèle',
      year: 2030,
      hall: 'CLIMATE_ENERGY' as const,
      durationType: 'PERMANENT' as const,
      isUnusualCollection: false,
      summary: 'Test de tri chronologique.',
      impactMetric: 'Impact neutre',
      estimatedMinutes: 10,
      accessibility: ['EASY_TO_READ_FALC' as const],
    };
    const sameYearExhibits = [
      { ...baseExhibit, id: 'ex-z' },
      { ...baseExhibit, id: 'ex-a' },
    ];
    const sorted = searchMuseumExhibits(sameYearExhibits);
    expect(sorted.map((item) => item.id)).toEqual(['ex-a', 'ex-z']);

    expect(() =>
      searchMuseumExhibits(CURATED_2046_EXHIBITS, {
        yearFrom: 2040,
        yearTo: 2030,
      }),
    ).toThrow(RangeError);

    expect(() =>
      searchMuseumExhibits(CURATED_2046_EXHIBITS, { yearFrom: 2000 }),
    ).toThrow(RangeError);
  });
});
