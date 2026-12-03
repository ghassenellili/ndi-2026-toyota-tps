import type {
  AccessibilityFeature,
  HumanityExhibit,
  ThematicHall,
} from './exhibit.js';

/**
 * Préférences d'une visite guidée personnalisée du Musée (2006–2046).
 */
export interface GuidedTourPreferences {
  readonly visitorGroupName: string;
  readonly halls?: readonly ThematicHall[];
  readonly includeEphemeral?: boolean;
  readonly unusualOnly?: boolean;
  readonly requiredAccessibility?: readonly AccessibilityFeature[];
  readonly maxDurationMinutes?: number;
}

/**
 * Parcours chronologique prêt à être suivi par un groupe de visiteurs.
 */
export interface GuidedTourPlan {
  readonly visitorGroupName: string;
  readonly stops: readonly HumanityExhibit[];
  readonly totalDurationMinutes: number;
  readonly coveredHalls: readonly ThematicHall[];
}

function matchesHallAndType(
  exhibit: HumanityExhibit,
  preferences: GuidedTourPreferences,
): boolean {
  if (
    preferences.halls !== undefined &&
    preferences.halls.length > 0 &&
    !preferences.halls.includes(exhibit.hall)
  ) {
    return false;
  }
  if (
    preferences.includeEphemeral === false &&
    exhibit.durationType === 'EPHEMERAL'
  ) {
    return false;
  }
  return preferences.unusualOnly !== true || exhibit.isUnusualCollection;
}

function matchesAccessibility(
  exhibit: HumanityExhibit,
  required: readonly AccessibilityFeature[] | undefined,
): boolean {
  if (required === undefined || required.length === 0) {
    return true;
  }
  return required.every((feature) => exhibit.accessibility.includes(feature));
}

function selectStopsWithinBudget(
  candidates: readonly HumanityExhibit[],
  maxDurationMinutes: number | undefined,
): HumanityExhibit[] {
  if (maxDurationMinutes === undefined) {
    return [...candidates];
  }
  if (!Number.isInteger(maxDurationMinutes) || maxDurationMinutes <= 0) {
    throw new RangeError('maxDurationMinutes must be a positive integer.');
  }

  const selected: HumanityExhibit[] = [];
  let elapsed = 0;
  for (const exhibit of candidates) {
    if (elapsed + exhibit.estimatedMinutes <= maxDurationMinutes) {
      selected.push(exhibit);
      elapsed += exhibit.estimatedMinutes;
    }
  }
  return selected;
}

/**
 * Construit une visite guidée chronologique (2006 ➔ 2046) ouverte à toutes et tous.
 */
export function buildGuidedTour(
  exhibits: readonly HumanityExhibit[],
  preferences: GuidedTourPreferences,
): GuidedTourPlan {
  const visitorGroupName = preferences.visitorGroupName.trim();
  if (visitorGroupName.length === 0) {
    throw new RangeError('visitorGroupName must not be empty.');
  }

  const filtered = exhibits
    .filter(
      (item) =>
        matchesHallAndType(item, preferences) &&
        matchesAccessibility(item, preferences.requiredAccessibility),
    )
    .sort(
      (left, right) =>
        left.year - right.year || left.id.localeCompare(right.id),
    );

  const stops = selectStopsWithinBudget(
    filtered,
    preferences.maxDurationMinutes,
  );
  const totalDurationMinutes = stops.reduce(
    (sum, item) => sum + item.estimatedMinutes,
    0,
  );
  const coveredHalls = [...new Set(stops.map((item) => item.hall))];

  return {
    visitorGroupName,
    stops,
    totalDurationMinutes,
    coveredHalls,
  };
}
