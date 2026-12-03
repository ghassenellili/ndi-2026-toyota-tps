import { describe, expect, it } from 'vitest';
import { CURATED_2046_EXHIBITS } from '../../../src/services/museum/museum-curator.service.js';
import { computeMuseumAnalytics } from '../../../src/services/museum/museum-analytics.service.js';

describe('Services Museum — computeMuseumAnalytics', () => {
  it('returns clean baseline metrics when exhibit list is empty', () => {
    expect(computeMuseumAnalytics([])).toEqual({
      totalExhibits: 0,
      permanentCount: 0,
      ephemeralCount: 0,
      unusualCount: 0,
      totalVisitMinutes: 0,
      universalAccessibilityPercent: 100,
    });
  });

  it('computes accurate counts and universal accessibility rate on curated 2046 exhibits', () => {
    const report = computeMuseumAnalytics(CURATED_2046_EXHIBITS);

    expect(report).toEqual({
      totalExhibits: 5,
      permanentCount: 3,
      ephemeralCount: 2,
      unusualCount: 2,
      totalVisitMinutes: 59,
      universalAccessibilityPercent: 40,
    });
  });
});
