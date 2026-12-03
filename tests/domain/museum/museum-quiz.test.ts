import { describe, expect, it } from 'vitest';
import {
  CURATED_2046_QUIZ,
  evaluateMuseumQuiz,
} from '../../../src/domain/museum/museum-quiz.js';

describe('Domain Museum — evaluateMuseumQuiz', () => {
  it('awards EXPLORATEUR_2046 when score is 80% or higher', () => {
    const result = evaluateMuseumQuiz('  Lina  ', CURATED_2046_QUIZ, [
      { questionId: 'q-solar', selectedIndex: 0 },
      { questionId: 'q-babel', selectedIndex: 1 },
      { questionId: 'q-ark', selectedIndex: 0 },
    ]);

    expect(result).toEqual({
      visitorName: 'Lina',
      totalQuestions: 3,
      correctAnswers: 3,
      scorePercent: 100,
      badge: 'EXPLORATEUR_2046',
    });
  });

  it('awards CURIEUX_TEMPORELLES for mid scores and APPRENTI_MUSEE for low scores', () => {
    const midResult = evaluateMuseumQuiz('Sami', CURATED_2046_QUIZ, [
      { questionId: 'q-solar', selectedIndex: 0 },
      { questionId: 'q-babel', selectedIndex: 1 },
      { questionId: 'q-ark', selectedIndex: 2 },
    ]);
    expect(midResult.badge).toBe('CURIEUX_TEMPORELLES');
    expect(midResult.scorePercent).toBe(66.67);

    const lowResult = evaluateMuseumQuiz('Alex', CURATED_2046_QUIZ, [
      { questionId: 'q-solar', selectedIndex: 2 },
    ]);
    expect(lowResult.badge).toBe('APPRENTI_MUSEE');
    expect(lowResult.correctAnswers).toBe(0);
  });

  it('rejects empty visitorName or empty question list', () => {
    expect(() =>
      evaluateMuseumQuiz('   ', CURATED_2046_QUIZ, []),
    ).toThrow(RangeError);

    expect(() => evaluateMuseumQuiz('Alex', [], [])).toThrow(RangeError);
  });
});
