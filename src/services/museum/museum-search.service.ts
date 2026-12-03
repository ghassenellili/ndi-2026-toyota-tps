import {
  MAX_MUSEUM_YEAR,
  MIN_MUSEUM_YEAR,
  type ExhibitionDurationType,
  type HumanityExhibit,
  type ThematicHall,
} from '../../domain/museum/exhibit.js';

/**
 * Critères de recherche multicritère dans les collections 2006–2046.
 */
export interface MuseumSearchCriteria {
  readonly query?: string;
  readonly hall?: ThematicHall;
  readonly durationType?: ExhibitionDurationType;
  readonly unusualOnly?: boolean;
  readonly yearFrom?: number;
  readonly yearTo?: number;
}

function validateYearRange(
  yearFrom: number | undefined,
  yearTo: number | undefined,
): void {
  const from = yearFrom ?? MIN_MUSEUM_YEAR;
  const to = yearTo ?? MAX_MUSEUM_YEAR;
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < MIN_MUSEUM_YEAR ||
    to > MAX_MUSEUM_YEAR ||
    from > to
  ) {
    throw new RangeError(
      `Year range must stay within ${String(MIN_MUSEUM_YEAR)}..${String(MAX_MUSEUM_YEAR)} with yearFrom <= yearTo.`,
    );
  }
}

function matchesQuery(exhibit: HumanityExhibit, normalizedQuery: string): boolean {
  if (normalizedQuery.length === 0) {
    return true;
  }
  const haystack = `${exhibit.title} ${exhibit.summary} ${exhibit.impactMetric}`.toLowerCase();
  return haystack.includes(normalizedQuery);
}

function matchesFilters(
  exhibit: HumanityExhibit,
  criteria: MuseumSearchCriteria,
  from: number,
  to: number,
): boolean {
  if (exhibit.year < from || exhibit.year > to) {
    return false;
  }
  if (criteria.hall !== undefined && exhibit.hall !== criteria.hall) {
    return false;
  }
  if (
    criteria.durationType !== undefined &&
    exhibit.durationType !== criteria.durationType
  ) {
    return false;
  }
  return criteria.unusualOnly !== true || exhibit.isUnusualCollection;
}

/**
 * Recherche des réussites du Musée selon un texte libre et des filtres thématiques.
 */
export function searchMuseumExhibits(
  exhibits: readonly HumanityExhibit[],
  criteria: MuseumSearchCriteria = {},
): readonly HumanityExhibit[] {
  validateYearRange(criteria.yearFrom, criteria.yearTo);

  const normalizedQuery = (criteria.query ?? '').trim().toLowerCase();
  const from = criteria.yearFrom ?? MIN_MUSEUM_YEAR;
  const to = criteria.yearTo ?? MAX_MUSEUM_YEAR;

  return exhibits
    .filter(
      (exhibit) =>
        matchesQuery(exhibit, normalizedQuery) &&
        matchesFilters(exhibit, criteria, from, to),
    )
    .sort(
      (left, right) =>
        left.year - right.year || left.id.localeCompare(right.id),
    );
}
