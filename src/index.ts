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
