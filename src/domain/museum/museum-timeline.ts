import type { HumanityExhibit } from './exhibit.js';

/**
 * Tranche décennale du Musée des Réussites de l'Humanité (2006–2046).
 */
export interface DecadeTimelineBucket {
  readonly label: '2006–2015' | '2016–2025' | '2026–2035' | '2036–2046';
  readonly startYear: 2006 | 2016 | 2026 | 2036;
  readonly endYear: 2015 | 2025 | 2035 | 2046;
  readonly exhibitCount: number;
  readonly highlights: readonly string[];
}

const DECADE_DEFINITIONS: readonly {
  readonly label: DecadeTimelineBucket['label'];
  readonly startYear: DecadeTimelineBucket['startYear'];
  readonly endYear: DecadeTimelineBucket['endYear'];
}[] = [
  { label: '2006–2015', startYear: 2006, endYear: 2015 },
  { label: '2016–2025', startYear: 2016, endYear: 2025 },
  { label: '2026–2035', startYear: 2026, endYear: 2035 },
  { label: '2036–2046', startYear: 2036, endYear: 2046 },
];

/**
 * Regroupe les réussites du Musée sur les 4 décennies (2006–2046).
 */
export function buildDecadeTimelineSummary(
  exhibits: readonly HumanityExhibit[],
): readonly DecadeTimelineBucket[] {
  return DECADE_DEFINITIONS.map((decade) => {
    const matching = exhibits
      .filter(
        (item) => item.year >= decade.startYear && item.year <= decade.endYear,
      )
      .sort((left, right) => left.year - right.year);

    return {
      label: decade.label,
      startYear: decade.startYear,
      endYear: decade.endYear,
      exhibitCount: matching.length,
      highlights: matching.map((item) => item.title),
    };
  });
}
