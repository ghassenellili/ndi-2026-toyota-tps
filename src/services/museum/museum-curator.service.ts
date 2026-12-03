import {
  validateExhibit,
  type HumanityExhibit,
} from '../../domain/museum/exhibit.js';
import {
  buildGuidedTour,
  type GuidedTourPlan,
  type GuidedTourPreferences,
} from '../../domain/museum/guided-tour.js';

export type MuseumDecadeStart = 2006 | 2016 | 2026 | 2036;

/**
 * Collection inaugurale « Retour de 2046 » couvrant les 4 décennies (2006–2046),
 * expositions permanentes, éphémères et collections insolites.
 */
export const CURATED_2046_EXHIBITS: readonly HumanityExhibit[] = [
  {
    id: 'ex-2015-paris-accord',
    title: 'Traité Climatique Universel & Essor Solaire Mondial',
    year: 2015,
    hall: 'CLIMATE_ENERGY',
    durationType: 'PERMANENT',
    isUnusualCollection: false,
    summary:
      'Coopération planétaire divisant par dix le coût du photovoltaïque en une décennie.',
    impactMetric: 'Capacité renouvelable multipliée par 8 entre 2015 et 2046',
    estimatedMinutes: 10,
    accessibility: [
      'AUDIO_DESCRIPTION',
      'EASY_TO_READ_FALC',
      'SIGN_LANGUAGE',
    ],
  },
  {
    id: 'ex-2023-malaria-vaccine',
    title: 'Déploiement Mondial des Premiers Vaccins antipaludiques R21',
    year: 2023,
    hall: 'HEALTH_LIFE',
    durationType: 'PERMANENT',
    isUnusualCollection: false,
    summary:
      'Campagne pédiatrique historique coordonnée par l’OMS et l’alliance vaccinale.',
    impactMetric: 'Chute de 78% de la mortalité infantile liée au paludisme',
    estimatedMinutes: 12,
    accessibility: ['AUDIO_DESCRIPTION', 'EASY_TO_READ_FALC', 'TACTILE_MODEL'],
  },
  {
    id: 'ex-2029-unusual-charger-babel',
    title: 'La Tour de Babel des 47 Chargeurs Obsolètes',
    year: 2029,
    hall: 'RESPONSIBLE_DIGITAL',
    durationType: 'EPHEMERAL',
    isUnusualCollection: true,
    summary:
      'Sculpture insolite célébrant la standardisation universelle et le droit mondial à la réparabilité.',
    impactMetric: '11 millions de tonnes de déchets électroniques évitées',
    estimatedMinutes: 8,
    accessibility: [
      'AUDIO_DESCRIPTION',
      'EASY_TO_READ_FALC',
      'SIGN_LANGUAGE',
      'TACTILE_MODEL',
    ],
  },
  {
    id: 'ex-2034-high-seas-sanctuary',
    title: 'Sanctuarisation de 40% de la Haute Mer',
    year: 2034,
    hall: 'SOLIDARITY_RIGHTS',
    durationType: 'PERMANENT',
    isUnusualCollection: false,
    summary:
      'Gouvernance partagée des océans protégeant les corridors migratoires marins.',
    impactMetric: 'Renaissance de 120 espèces marines menacées',
    estimatedMinutes: 14,
    accessibility: ['AUDIO_DESCRIPTION', 'EASY_TO_READ_FALC', 'SIGN_LANGUAGE'],
  },
  {
    id: 'ex-2046-orbital-seed-ark',
    title: 'Arche Botanique Lunaire & Semences Résilientes',
    year: 2046,
    hall: 'SCIENCE_SPACE',
    durationType: 'EPHEMERAL',
    isUnusualCollection: true,
    summary:
      'Capsule coopérative conservant 2 millions de variétés végétales en libre accès scientifique.',
    impactMetric: '195 nations contributrices en bien commun',
    estimatedMinutes: 15,
    accessibility: [
      'AUDIO_DESCRIPTION',
      'EASY_TO_READ_FALC',
      'SIGN_LANGUAGE',
      'TACTILE_MODEL',
    ],
  },
];

/**
 * Service Conservateur du Musée des Réussites de l'Humanité (2006–2046).
 */
export class MuseumCuratorService {
  private readonly catalog = new Map<string, HumanityExhibit>();

  public constructor(
    initialExhibits: readonly HumanityExhibit[] = CURATED_2046_EXHIBITS,
  ) {
    for (const exhibit of initialExhibits) {
      this.registerExhibit(exhibit);
    }
  }

  public registerExhibit(exhibit: HumanityExhibit): HumanityExhibit {
    const validated = validateExhibit(exhibit);
    if (this.catalog.has(validated.id)) {
      throw new Error(`Duplicate exhibit id: "${validated.id}".`);
    }
    this.catalog.set(validated.id, validated);
    return validated;
  }

  public listExhibits(): readonly HumanityExhibit[] {
    return [...this.catalog.values()].sort(
      (left, right) =>
        left.year - right.year || left.id.localeCompare(right.id),
    );
  }

  public getUnusualCollection(): readonly HumanityExhibit[] {
    return this.listExhibits().filter((item) => item.isUnusualCollection);
  }

  public getExhibitsByDecade(
    decadeStart: MuseumDecadeStart,
  ): readonly HumanityExhibit[] {
    const decadeEnd = decadeStart === 2036 ? 2046 : decadeStart + 9;
    return this.listExhibits().filter(
      (item) => item.year >= decadeStart && item.year <= decadeEnd,
    );
  }

  public createGuidedTour(preferences: GuidedTourPreferences): GuidedTourPlan {
    return buildGuidedTour(this.listExhibits(), preferences);
  }
}
