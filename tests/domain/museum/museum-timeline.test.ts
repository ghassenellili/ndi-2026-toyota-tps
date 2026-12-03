import { describe, expect, it } from 'vitest';
import { buildDecadeTimelineSummary } from '../../../src/domain/museum/museum-timeline.js';
import { CURATED_2046_EXHIBITS } from '../../../src/services/museum/museum-curator.service.js';

describe('Domain Museum — buildDecadeTimelineSummary', () => {
  it('groups curated 2006–2046 exhibits across the four museum decades', () => {
    const timeline = buildDecadeTimelineSummary(CURATED_2046_EXHIBITS);

    expect(timeline).toHaveLength(4);
    expect(timeline.map((bucket) => bucket.exhibitCount)).toEqual([1, 1, 2, 1]);
    expect(timeline[0]?.label).toBe('2006–2015');
    expect(timeline[3]?.label).toBe('2036–2046');
    expect(timeline[2]?.highlights).toHaveLength(2);
  });

  it('returns empty highlights when no exhibits are provided', () => {
    const timeline = buildDecadeTimelineSummary([]);

    expect(timeline.every((bucket) => bucket.exhibitCount === 0)).toBe(true);
    expect(timeline.every((bucket) => bucket.highlights.length === 0)).toBe(
      true,
    );
  });
});
