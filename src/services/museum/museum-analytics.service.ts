import type {
  AccessibilityFeature,
  HumanityExhibit,
} from '../../domain/museum/exhibit.js';

/**
 * Indicateurs d'ouverture universelle et de richesse documentaire du Musée.
 */
export interface MuseumAnalyticsReport {
  readonly totalExhibits: number;
  readonly permanentCount: number;
  readonly ephemeralCount: number;
  readonly unusualCount: number;
  readonly totalVisitMinutes: number;
  readonly universalAccessibilityPercent: number;
}

const ALL_ACCESSIBILITY_FEATURES: readonly AccessibilityFeature[] = [
  'AUDIO_DESCRIPTION',
  'EASY_TO_READ_FALC',
  'SIGN_LANGUAGE',
  'TACTILE_MODEL',
];

function isFullyAccessible(exhibit: HumanityExhibit): boolean {
  return ALL_ACCESSIBILITY_FEATURES.every((feature) =>
    exhibit.accessibility.includes(feature),
  );
}

/**
 * Calcule les indicateurs d'inclusion et d'exposition du Musée (2006–2046).
 */
export function computeMuseumAnalytics(
  exhibits: readonly HumanityExhibit[],
): MuseumAnalyticsReport {
  const totalExhibits = exhibits.length;
  if (totalExhibits === 0) {
    return {
      totalExhibits: 0,
      permanentCount: 0,
      ephemeralCount: 0,
      unusualCount: 0,
      totalVisitMinutes: 0,
      universalAccessibilityPercent: 100,
    };
  }

  const permanentCount = exhibits.filter(
    (item) => item.durationType === 'PERMANENT',
  ).length;
  const ephemeralCount = totalExhibits - permanentCount;
  const unusualCount = exhibits.filter(
    (item) => item.isUnusualCollection,
  ).length;
  const totalVisitMinutes = exhibits.reduce(
    (sum, item) => sum + item.estimatedMinutes,
    0,
  );
  const fullyAccessibleCount = exhibits.filter(isFullyAccessible).length;

  return {
    totalExhibits,
    permanentCount,
    ephemeralCount,
    unusualCount,
    totalVisitMinutes,
    universalAccessibilityPercent:
      Math.round((fullyAccessibleCount / totalExhibits) * 10_000) / 100,
  };
}
