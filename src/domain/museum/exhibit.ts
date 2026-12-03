export const MIN_MUSEUM_YEAR = 2006;
export const MAX_MUSEUM_YEAR = 2046;

/**
 * Salles thématiques du Musée des Réussites de l'Humanité (2006–2046).
 */
export type ThematicHall =
  | 'CLIMATE_ENERGY'
  | 'HEALTH_LIFE'
  | 'SOLIDARITY_RIGHTS'
  | 'SCIENCE_SPACE'
  | 'RESPONSIBLE_DIGITAL';

/**
 * Type d'exposition : permanente ou éphémère.
 */
export type ExhibitionDurationType = 'PERMANENT' | 'EPHEMERAL';

/**
 * Dispositifs d'ouverture et d'accessibilité universelle (« ouvert à toutes et tous »).
 */
export type AccessibilityFeature =
  | 'AUDIO_DESCRIPTION'
  | 'EASY_TO_READ_FALC'
  | 'SIGN_LANGUAGE'
  | 'TACTILE_MODEL';

/**
 * Œuvre ou réussite humaine exposée entre 2006 et 2046.
 */
export interface HumanityExhibit {
  readonly id: string;
  readonly title: string;
  readonly year: number;
  readonly hall: ThematicHall;
  readonly durationType: ExhibitionDurationType;
  readonly isUnusualCollection: boolean;
  readonly summary: string;
  readonly impactMetric: string;
  readonly estimatedMinutes: number;
  readonly accessibility: readonly AccessibilityFeature[];
}

function assertNonEmptyText(value: string, fieldName: string): string {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new RangeError(`${fieldName} must not be empty.`);
  }
  return trimmed;
}

function assertValidExhibitYear(year: number): void {
  if (
    !Number.isInteger(year) ||
    year < MIN_MUSEUM_YEAR ||
    year > MAX_MUSEUM_YEAR
  ) {
    throw new RangeError(
      `Exhibit year must be an integer between ${String(MIN_MUSEUM_YEAR)} and ${String(MAX_MUSEUM_YEAR)}.`,
    );
  }
}

function assertPositiveMinutes(minutes: number): void {
  if (!Number.isInteger(minutes) || minutes <= 0) {
    throw new RangeError('estimatedMinutes must be a positive integer.');
  }
}

/**
 * Valide et normalise une réussite du Musée (2006–2046).
 */
export function validateExhibit(exhibit: HumanityExhibit): HumanityExhibit {
  const id = assertNonEmptyText(exhibit.id, 'id');
  const title = assertNonEmptyText(exhibit.title, 'title');
  const summary = assertNonEmptyText(exhibit.summary, 'summary');
  const impactMetric = assertNonEmptyText(exhibit.impactMetric, 'impactMetric');

  assertValidExhibitYear(exhibit.year);
  assertPositiveMinutes(exhibit.estimatedMinutes);

  if (exhibit.accessibility.length === 0) {
    throw new RangeError(
      'Each exhibit must provide at least one accessibility feature.',
    );
  }

  return {
    ...exhibit,
    id,
    title,
    summary,
    impactMetric,
    accessibility: [...new Set(exhibit.accessibility)],
  };
}
