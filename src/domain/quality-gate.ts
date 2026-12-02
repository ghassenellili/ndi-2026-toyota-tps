/**
 * Statut du Quality Gate selon le principe Jidoka :
 * - `GREEN` : la chaîne continue normalement.
 * - `ANDON_STOP` : anomalie détectée, arrêt immédiat de la chaîne.
 */
export type QualityStatus = 'GREEN' | 'ANDON_STOP';

/**
 * Seuils de tolérance du Quality Gate TPS.
 */
export interface QualityThresholds {
  readonly minCoveragePercent: number;
  readonly maxLintWarnings: number;
  readonly maxVulnerabilities: number;
}

/**
 * Métriques mesurées lors d'une inspection de livraison logicielle.
 */
export interface InspectionMetrics {
  readonly lineName: string;
  readonly commitSha: string;
  readonly coveragePercent: number;
  readonly lintWarnings: number;
  readonly vulnerabilities: number;
  readonly secretsDetected: number;
}

/**
 * Métadonnées d'identification d'un rapport d'inspection.
 */
export interface InspectionMetadata {
  readonly id: string;
  readonly timestamp: string;
}

/**
 * Rapport immuable produit après évaluation du Quality Gate.
 */
export interface InspectionReport {
  readonly id: string;
  readonly timestamp: string;
  readonly lineName: string;
  readonly commitSha: string;
  readonly status: QualityStatus;
  readonly reasons: readonly string[];
  readonly metrics: InspectionMetrics;
}

/**
 * Port de persistance des rapports d'inspection (Architecture Hexagonale).
 */
export interface InspectionRepository {
  save(report: InspectionReport): void;
  findAll(): readonly InspectionReport[];
  findByLine(lineName: string): readonly InspectionReport[];
}

/**
 * Seuils par défaut appliquant la politique Zéro Défaut TPS.
 */
export const DEFAULT_QUALITY_THRESHOLDS: QualityThresholds = {
  minCoveragePercent: 80,
  maxLintWarnings: 0,
  maxVulnerabilities: 0,
};

function isPercentageValid(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 100;
}

function isNonNegativeInteger(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

/**
 * Vérifie la cohérence métier des seuils du Quality Gate.
 */
export function validateThresholds(thresholds: QualityThresholds): void {
  if (!isPercentageValid(thresholds.minCoveragePercent)) {
    throw new RangeError(
      'minCoveragePercent must be a finite number between 0 and 100.',
    );
  }
  if (!isNonNegativeInteger(thresholds.maxLintWarnings)) {
    throw new RangeError('maxLintWarnings must be a non-negative integer.');
  }
  if (!isNonNegativeInteger(thresholds.maxVulnerabilities)) {
    throw new RangeError('maxVulnerabilities must be a non-negative integer.');
  }
}

/**
 * Vérifie la validité des métriques d'entrée avant évaluation.
 */
export function validateMetrics(metrics: InspectionMetrics): void {
  if (metrics.lineName.trim().length === 0) {
    throw new RangeError('lineName must not be empty.');
  }
  if (metrics.commitSha.trim().length === 0) {
    throw new RangeError('commitSha must not be empty.');
  }
  if (!isPercentageValid(metrics.coveragePercent)) {
    throw new RangeError(
      'coveragePercent must be a finite number between 0 and 100.',
    );
  }
  if (
    !isNonNegativeInteger(metrics.lintWarnings) ||
    !isNonNegativeInteger(metrics.vulnerabilities) ||
    !isNonNegativeInteger(metrics.secretsDetected)
  ) {
    throw new RangeError(
      'lintWarnings, vulnerabilities, and secretsDetected must be non-negative integers.',
    );
  }
}

function collectViolations(
  metrics: InspectionMetrics,
  thresholds: QualityThresholds,
): string[] {
  const reasons: string[] = [];

  if (metrics.secretsDetected > 0) {
    reasons.push(
      `Exposed secrets detected: ${String(metrics.secretsDetected)} (zero tolerance).`,
    );
  }
  if (metrics.lintWarnings > thresholds.maxLintWarnings) {
    reasons.push(
      `Lint warnings (${String(metrics.lintWarnings)}) exceed maximum allowed (${String(thresholds.maxLintWarnings)}).`,
    );
  }
  if (metrics.coveragePercent < thresholds.minCoveragePercent) {
    reasons.push(
      `Code coverage (${String(metrics.coveragePercent)}%) is below threshold (${String(thresholds.minCoveragePercent)}%).`,
    );
  }
  if (metrics.vulnerabilities > thresholds.maxVulnerabilities) {
    reasons.push(
      `Security vulnerabilities (${String(metrics.vulnerabilities)}) exceed maximum allowed (${String(thresholds.maxVulnerabilities)}).`,
    );
  }

  return reasons;
}

/**
 * Évalue les métriques d'un commit selon les règles Jidoka / Andon.
 */
export function evaluateQualityGate(
  metrics: InspectionMetrics,
  thresholds: QualityThresholds,
  metadata: InspectionMetadata,
): InspectionReport {
  validateThresholds(thresholds);
  validateMetrics(metrics);

  if (
    metadata.id.trim().length === 0 ||
    metadata.timestamp.trim().length === 0
  ) {
    throw new RangeError('metadata id and timestamp must not be empty.');
  }

  const reasons = collectViolations(metrics, thresholds);
  const status: QualityStatus = reasons.length === 0 ? 'GREEN' : 'ANDON_STOP';

  return {
    id: metadata.id.trim(),
    timestamp: metadata.timestamp.trim(),
    lineName: metrics.lineName.trim(),
    commitSha: metrics.commitSha.trim(),
    status,
    reasons,
    metrics: {
      ...metrics,
      lineName: metrics.lineName.trim(),
      commitSha: metrics.commitSha.trim(),
    },
  };
}
