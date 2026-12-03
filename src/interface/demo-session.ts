import { InMemoryInspectionRepository } from '../services/in-memory-inspection.repository.js';
import { KaizenInspectionService } from '../services/kaizen-inspection.service.js';
import { AndonController } from './andon-controller.js';
import { loadEnvironmentConfig } from './env-config.js';
import { parseInspectionMetricsPayload } from './metrics-validator.js';

/**
 * Exécute une session de démonstration TPS complète (Poka-Yoke + Jidoka + Kaizen)
 * sans aucune dépendance circulaire.
 */
export function runDemoSession(
  env: Readonly<Record<string, string | undefined>> = process.env,
): string {
  const config = loadEnvironmentConfig(env);
  const repository = new InMemoryInspectionRepository();
  const service = new KaizenInspectionService({
    repository,
    thresholds: config.thresholds,
  });
  const controller = new AndonController(service);
  const validatedMetrics = parseInspectionMetricsPayload({
    lineName: config.defaultLineName,
    commitSha: 'xmind01',
    coveragePercent: 100,
    lintWarnings: 0,
    vulnerabilities: 0,
    secretsDetected: 0,
  });
  const result = controller.handleInspection(validatedMetrics);
  return `${result.banner} | Avg Coverage: ${String(result.summary.averageCoveragePercent)}%`;
}
