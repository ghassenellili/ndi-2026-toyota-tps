import type { ThematicHall } from './exhibit.js';

/**
 * Témoignage déposé par un visiteur dans la Capsule Temporelle 2046 du Musée.
 */
export interface TimeCapsuleEntry {
  readonly id: string;
  readonly authorName: string;
  readonly targetYear: number;
  readonly favoriteHall: ThematicHall;
  readonly message: string;
}

const MIN_CAPSULE_YEAR = 2026;
const MAX_CAPSULE_YEAR = 2046;
const MAX_MESSAGE_LENGTH = 280;

/**
 * Valide et normalise un témoignage de la Capsule Temporelle (2026–2046).
 */
export function validateTimeCapsuleEntry(
  entry: TimeCapsuleEntry,
): TimeCapsuleEntry {
  const id = entry.id.trim();
  const authorName = entry.authorName.trim();
  const message = entry.message.trim();

  if (id.length === 0 || authorName.length === 0 || message.length === 0) {
    throw new RangeError('id, authorName, and message must not be empty.');
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new RangeError(
      `message must not exceed ${String(MAX_MESSAGE_LENGTH)} characters.`,
    );
  }
  if (
    !Number.isInteger(entry.targetYear) ||
    entry.targetYear < MIN_CAPSULE_YEAR ||
    entry.targetYear > MAX_CAPSULE_YEAR
  ) {
    throw new RangeError(
      `targetYear must be an integer between ${String(MIN_CAPSULE_YEAR)} and ${String(MAX_CAPSULE_YEAR)}.`,
    );
  }

  return {
    ...entry,
    id,
    authorName,
    message,
  };
}

/**
 * Livre d'or immuable de la Capsule Temporelle du Musée.
 */
export class TimeCapsuleGuestbook {
  private readonly entries: TimeCapsuleEntry[] = [];

  public addEntry(entry: TimeCapsuleEntry): TimeCapsuleEntry {
    const validated = validateTimeCapsuleEntry(entry);
    this.entries.push(validated);
    return validated;
  }

  public listEntries(): readonly TimeCapsuleEntry[] {
    return [...this.entries];
  }

  public listByHall(hall: ThematicHall): readonly TimeCapsuleEntry[] {
    return this.entries.filter((entry) => entry.favoriteHall === hall);
  }
}
