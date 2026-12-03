import { z } from 'zod';
import type { InspectionMetrics } from '../domain/quality-gate.js';

const inspectionMetricsSchema = z.object({
  lineName: z.string().trim().min(1),
  commitSha: z.string().trim().min(1),
  coveragePercent: z.number().min(0).max(100),
  lintWarnings: z.number().int().min(0),
  vulnerabilities: z.number().int().min(0),
  secretsDetected: z.number().int().min(0),
});

/**
 * Garde-fou Poka-Yoke : valide une charge utile externe brute avant entrée dans le domaine.
 */
export function parseInspectionMetricsPayload(
  payload: unknown,
): InspectionMetrics {
  return inspectionMetricsSchema.parse(payload);
}
