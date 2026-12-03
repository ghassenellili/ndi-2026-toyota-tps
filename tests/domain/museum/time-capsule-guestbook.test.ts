import { describe, expect, it } from 'vitest';
import {
  TimeCapsuleGuestbook,
  validateTimeCapsuleEntry,
  type TimeCapsuleEntry,
} from '../../../src/domain/museum/time-capsule-guestbook.js';

describe('Domain Museum — TimeCapsuleGuestbook', () => {
  const sampleEntry: TimeCapsuleEntry = {
    id: '  cap-1  ',
    authorName: '  Inès  ',
    targetYear: 2046,
    favoriteHall: 'CLIMATE_ENERGY',
    message: '  Fiers d’avoir protégé les océans et les récifs !  ',
  };

  it('validates, trims, stores, and filters time capsule entries by hall', () => {
    const guestbook = new TimeCapsuleGuestbook();
    const saved = guestbook.addEntry(sampleEntry);

    expect(saved).toEqual({
      id: 'cap-1',
      authorName: 'Inès',
      targetYear: 2046,
      favoriteHall: 'CLIMATE_ENERGY',
      message: 'Fiers d’avoir protégé les océans et les récifs !',
    });

    guestbook.addEntry({
      id: 'cap-2',
      authorName: 'Karim',
      targetYear: 2035,
      favoriteHall: 'HEALTH_LIFE',
      message: 'La santé ouverte à toutes et tous.',
    });

    expect(guestbook.listEntries()).toHaveLength(2);
    expect(guestbook.listByHall('CLIMATE_ENERGY')).toHaveLength(1);
  });

  it('rejects empty fields, overly long messages, or years outside 2026–2046', () => {
    expect(() =>
      validateTimeCapsuleEntry({ ...sampleEntry, authorName: '   ' }),
    ).toThrow(RangeError);

    expect(() =>
      validateTimeCapsuleEntry({
        ...sampleEntry,
        message: 'x'.repeat(281),
      }),
    ).toThrow(RangeError);

    expect(() =>
      validateTimeCapsuleEntry({ ...sampleEntry, targetYear: 2025 }),
    ).toThrow(RangeError);

    expect(() =>
      validateTimeCapsuleEntry({ ...sampleEntry, targetYear: 2047 }),
    ).toThrow(RangeError);
  });
});
