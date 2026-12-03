import { describe, expect, it } from 'vitest';
import {
  CURATED_2046_EXHIBITS,
  MuseumCuratorService,
} from '../../../src/services/museum/museum-curator.service.js';

describe('Services Museum — MuseumCuratorService', () => {
  it('loads the curated 2006–2046 collection chronologically and exposes unusual exhibits', () => {
    const curator = new MuseumCuratorService();
    const all = curator.listExhibits();

    expect(all).toHaveLength(CURATED_2046_EXHIBITS.length);
    expect(all[0]?.year).toBe(2015);
    expect(all.at(-1)?.year).toBe(2046);

    const unusual = curator.getUnusualCollection();
    expect(unusual).toHaveLength(2);
    expect(unusual.every((item) => item.isUnusualCollection)).toBe(true);
  });

  it('registers new exhibits, sorts tie-broken years by id, and rejects duplicate ids', () => {
    const curator = new MuseumCuratorService([]);

    curator.registerExhibit({
      id: 'ex-b',
      title: ' Forêt Urbaine Mondiale ',
      year: 2040,
      hall: 'CLIMATE_ENERGY',
      durationType: 'PERMANENT',
      isUnusualCollection: false,
      summary: 'Rafraîchissement naturel de 500 métropoles.',
      impactMetric: '-4°C lors des canicules estivales',
      estimatedMinutes: 10,
      accessibility: ['EASY_TO_READ_FALC'],
    });
    curator.registerExhibit({
      id: 'ex-a',
      title: 'Traducteur Universel Langues des Signes',
      year: 2040,
      hall: 'SOLIDARITY_RIGHTS',
      durationType: 'PERMANENT',
      isUnusualCollection: false,
      summary: 'Communication temps réel ouverte et frugale.',
      impactMetric: '70 millions d’utilisateurs quotidiens',
      estimatedMinutes: 10,
      accessibility: ['SIGN_LANGUAGE', 'EASY_TO_READ_FALC'],
    });

    expect(curator.listExhibits().map((item) => item.id)).toEqual([
      'ex-a',
      'ex-b',
    ]);

    expect(() =>
      curator.registerExhibit({
        id: 'ex-a',
        title: 'Doublon',
        year: 2041,
        hall: 'SCIENCE_SPACE',
        durationType: 'EPHEMERAL',
        isUnusualCollection: false,
        summary: 'Test doublon',
        impactMetric: 'N/A',
        estimatedMinutes: 5,
        accessibility: ['EASY_TO_READ_FALC'],
      }),
    ).toThrow('Duplicate exhibit id: "ex-a".');
  });

  it('filters exhibits by decade (including 2036–2046 inclusive) and builds guided tours', () => {
    const curator = new MuseumCuratorService();

    expect(curator.getExhibitsByDecade(2006)).toHaveLength(1);
    expect(curator.getExhibitsByDecade(2016)).toHaveLength(1);
    expect(curator.getExhibitsByDecade(2026)).toHaveLength(2);
    expect(curator.getExhibitsByDecade(2036)).toHaveLength(1);

    const tour = curator.createGuidedTour({
      visitorGroupName: 'Familles & Scolaires 2046',
      requiredAccessibility: ['SIGN_LANGUAGE'],
    });
    expect(tour.stops.length).toBeGreaterThanOrEqual(4);
  });
});
