/**
 * Question pédagogique du Quiz « Retour de 2046 » du Musée des Réussites de l'Humanité.
 */
export interface MuseumQuizQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly choices: readonly string[];
  readonly correctIndex: number;
  readonly explanation: string;
}

/**
 * Réponse soumise par un visiteur pour une question donnée.
 */
export interface QuizAnswerSubmission {
  readonly questionId: string;
  readonly selectedIndex: number;
}

/**
 * Résultat détaillé et accessible d'une session de quiz.
 */
export interface MuseumQuizResult {
  readonly visitorName: string;
  readonly totalQuestions: number;
  readonly correctAnswers: number;
  readonly scorePercent: number;
  readonly badge: 'EXPLORATEUR_2046' | 'CURIEUX_TEMPORELLES' | 'APPRENTI_MUSEE';
}

export const CURATED_2046_QUIZ: readonly MuseumQuizQuestion[] = [
  {
    id: 'q-solar',
    prompt:
      'Quel traité de 2015 a accéléré l’essor mondial de l’énergie solaire ?',
    choices: [
      'Traité Climatique Universel (Accord de Paris)',
      'Protocole Lunaire de 2002',
      'Charte Maritime de 1998',
    ],
    correctIndex: 0,
    explanation:
      'La coopération engagée en 2015 a divisé par dix le coût du photovoltaïque.',
  },
  {
    id: 'q-babel',
    prompt:
      'Que célèbre l’exposition insolite « La Tour de Babel des 47 Chargeurs Obsolètes » ?',
    choices: [
      'La hausse du nombre de câbles incompatibles',
      'La standardisation universelle et le droit à la réparabilité',
      'L’interdiction des téléphones portables',
    ],
    correctIndex: 1,
    explanation:
      'La standardisation a évité 11 millions de tonnes de déchets électroniques.',
  },
  {
    id: 'q-ark',
    prompt:
      'En 2046, quel est le rôle de l’Arche Botanique Lunaire ?',
    choices: [
      'Conserver 2 millions de variétés végétales en bien commun',
      'Vendre des plantes de luxe',
      'Remplacer les forêts terrestres',
    ],
    correctIndex: 0,
    explanation:
      '195 nations y contribuent en libre accès scientifique.',
  },
];

function resolveBadge(
  scorePercent: number,
): 'EXPLORATEUR_2046' | 'CURIEUX_TEMPORELLES' | 'APPRENTI_MUSEE' {
  if (scorePercent >= 80) {
    return 'EXPLORATEUR_2046';
  }
  if (scorePercent >= 50) {
    return 'CURIEUX_TEMPORELLES';
  }
  return 'APPRENTI_MUSEE';
}

/**
 * Évalue les réponses d'un visiteur au Quiz 2046 et attribue un badge.
 */
export function evaluateMuseumQuiz(
  visitorName: string,
  questions: readonly MuseumQuizQuestion[],
  submissions: readonly QuizAnswerSubmission[],
): MuseumQuizResult {
  const normalizedName = visitorName.trim();
  if (normalizedName.length === 0) {
    throw new RangeError('visitorName must not be empty.');
  }
  if (questions.length === 0) {
    throw new RangeError('questions must not be empty.');
  }

  const answerByQuestion = new Map<string, number>();
  for (const submission of submissions) {
    answerByQuestion.set(submission.questionId, submission.selectedIndex);
  }

  let correctAnswers = 0;
  for (const question of questions) {
    if (answerByQuestion.get(question.id) === question.correctIndex) {
      correctAnswers += 1;
    }
  }

  const scorePercent =
    Math.round((correctAnswers / questions.length) * 10_000) / 100;

  return {
    visitorName: normalizedName,
    totalQuestions: questions.length,
    correctAnswers,
    scorePercent,
    badge: resolveBadge(scorePercent),
  };
}
