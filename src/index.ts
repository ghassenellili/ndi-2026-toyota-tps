export {
  DEFAULT_QUALITY_THRESHOLDS,
  evaluateQualityGate,
  validateMetrics,
  validateThresholds,
  type InspectionMetadata,
  type InspectionMetrics,
  type InspectionReport,
  type InspectionRepository,
  type QualityStatus,
  type QualityThresholds,
} from './domain/quality-gate.js';

export { InMemoryInspectionRepository } from './services/in-memory-inspection.repository.js';
export {
  KaizenInspectionService,
  type KaizenServiceDependencies,
  type KaizenSummary,
} from './services/kaizen-inspection.service.js';

export {
  AndonController,
  type AndonControllerResponse,
} from './interface/andon-controller.js';
export {
  loadEnvironmentConfig,
  type AppEnvironmentConfig,
} from './interface/env-config.js';
export { parseInspectionMetricsPayload } from './interface/metrics-validator.js';
export { runDemoSession } from './interface/demo-session.js';

export {
  MAX_MUSEUM_YEAR,
  MIN_MUSEUM_YEAR,
  validateExhibit,
  type AccessibilityFeature,
  type ExhibitionDurationType,
  type HumanityExhibit,
  type ThematicHall,
} from './domain/museum/exhibit.js';
export {
  buildGuidedTour,
  type GuidedTourPlan,
  type GuidedTourPreferences,
} from './domain/museum/guided-tour.js';
export {
  CURATED_2046_EXHIBITS,
  MuseumCuratorService,
  type MuseumDecadeStart,
} from './services/museum/museum-curator.service.js';
export {
  TimeCapsuleGuestbook,
  validateTimeCapsuleEntry,
  type TimeCapsuleEntry,
} from './domain/museum/time-capsule-guestbook.js';
export { parseVisitorExhibitSubmission } from './interface/museum/exhibit-submission.validator.js';
export {
  computeMuseumAnalytics,
  type MuseumAnalyticsReport,
} from './services/museum/museum-analytics.service.js';
export { escapeHtml } from './interface/museum/html-escape.js';
export {
  formatAccessibilityLabel,
  formatHallLabel,
} from './interface/museum/hall-presenter.js';
export {
  renderMuseumPageHtml,
  type MuseumRenderOptions,
} from './interface/museum/museum-page.renderer.js';
export {
  CURATED_2046_QUIZ,
  evaluateMuseumQuiz,
  type MuseumQuizQuestion,
  type MuseumQuizResult,
  type QuizAnswerSubmission,
} from './domain/museum/museum-quiz.js';
export {
  searchMuseumExhibits,
  type MuseumSearchCriteria,
} from './services/museum/museum-search.service.js';
export {
  MuseumRouter,
  type MuseumRouterRequest,
  type MuseumRouterResponse,
} from './interface/museum/museum-router.js';
export {
  buildDecadeTimelineSummary,
  type DecadeTimelineBucket,
} from './domain/museum/museum-timeline.js';
export { buildMuseumHtmlSnapshot } from './interface/museum/museum-site-builder.js';

import { AndonController } from './interface/andon-controller.js';
import { loadEnvironmentConfig } from './interface/env-config.js';
import { InMemoryInspectionRepository } from './services/in-memory-inspection.repository.js';
import { KaizenInspectionService } from './services/kaizen-inspection.service.js';

/**
 * Fabrique prête à l'emploi assemblant les trois couches TPS
 * (Domaine, Services/Données, Interface) par injection de dépendances.
 */
export function createTpsQualityLine(
  env: Readonly<Record<string, string | undefined>> = process.env,
): AndonController {
  const config = loadEnvironmentConfig(env);
  const repository = new InMemoryInspectionRepository();
  const service = new KaizenInspectionService({
    repository,
    thresholds: config.thresholds,
  });
  return new AndonController(service);
}
