import { describe, expect, it } from 'vitest';
import type { HumanityExhibit } from '../../../src/domain/museum/exhibit.js';
import { buildGuidedTour } from '../../../src/domain/museum/guided-tour.js';

describe('Domain Museum — buildGuidedTour', () => {
  const sampleExhibits: readonly HumanityExhibit[] = [
    {
      id: 'ex-2',
      title: 'Réseau Électrique 100% Renouvelable Européen',
      year: 2038,
      hall: 'CLIMATE_ENERGY',
      durationType: 'PERMANENT',
      isUnusualCollection: false,
      summary: 'Interconnexion solaire-éolienne continentale.',
      impactMetric: '-82% émissions CO2 secteur énergétique',
      estimatedMinutes: 15,
      accessibility: ['AUDIO_DESCRIPTION', 'EASY_TO_READ_FALC'],
    },
    {
      id: 'ex-1',
      title: 'Dernier Téléphone Jetable Non-Réparable',
      year: 2029,
      hall: 'RESPONSIBLE_DIGITAL',
      durationType: 'EPHEMERAL',
      isUnusualCollection: true,
      summary: 'Pièce insolite rappelant la fin de l’obsolescence programmée.',
      impactMetric: 'Indice de réparabilité mondial moyen à 9.4/10',
      estimatedMinutes: 10,
      accessibility: [
        'AUDIO_DESCRIPTION',
        'EASY_TO_READ_FALC',
        'SIGN_LANGUAGE',
        'TACTILE_MODEL',
      ],
    },
    {
      id: 'ex-0',
      title: 'Vaccin Universel ARNm Paludisme',
      year: 2029,
      hall: 'HEALTH_LIFE',
      durationType: 'PERMANENT',
      isUnusualCollection: false,
      summary: 'Éradication du paludisme dans 40 pays.',
      impactMetric: '600 000 vies sauvées par an',
      estimatedMinutes: 12,
      accessibility: ['EASY_TO_READ_FALC'],
    },
  ];

  it('orders stops chronologically (with id tie-breaker) and computes duration and halls', () => {
    const plan = buildGuidedTour(sampleExhibits, {
      visitorGroupName: '  Lycée Jean-Perrin 2046  ',
    });

    expect(plan.visitorGroupName).toBe('Lycée Jean-Perrin 2046');
    expect(plan.stops.map((item) => item.id)).toEqual(['ex-0', 'ex-1', 'ex-2']);
    expect(plan.totalDurationMinutes).toBe(37);
    expect(plan.coveredHalls).toEqual([
      'HEALTH_LIFE',
      'RESPONSIBLE_DIGITAL',
      'CLIMATE_ENERGY',
    ]);
  });

  it('filters by hall, permanent-only, unusual-only, accessibility, and max duration budget', () => {
    const unusualAccessible = buildGuidedTour(sampleExhibits, {
      visitorGroupName: 'Groupe Accessibilité Universelle',
      unusualOnly: true,
      requiredAccessibility: ['SIGN_LANGUAGE', 'TACTILE_MODEL'],
    });
    expect(unusualAccessible.stops.map((item) => item.id)).toEqual(['ex-1']);

    const permanentBudget = buildGuidedTour(sampleExhibits, {
      visitorGroupName: 'Visite Express',
      halls: ['HEALTH_LIFE', 'RESPONSIBLE_DIGITAL'],
      includeEphemeral: false,
      requiredAccessibility: [],
      maxDurationMinutes: 20,
    });
    expect(permanentBudget.stops.map((item) => item.id)).toEqual(['ex-0']);
    expect(permanentBudget.totalDurationMinutes).toBe(12);

    const cappedAllHalls = buildGuidedTour(sampleExhibits, {
      visitorGroupName: 'Visite 25 min',
      maxDurationMinutes: 25,
    });
    expect(cappedAllHalls.stops.map((item) => item.id)).toEqual([
      'ex-0',
      'ex-1',
    ]);
  });

  it('rejects empty visitorGroupName or invalid maxDurationMinutes', () => {
    expect(() =>
      buildGuidedTour(sampleExhibits, { visitorGroupName: '   ' }),
    ).toThrow(RangeError);

    expect(() =>
      buildGuidedTour(sampleExhibits, {
        visitorGroupName: 'Groupe A',
        maxDurationMinutes: 0,
      }),
    ).toThrow(RangeError);
  });
});
