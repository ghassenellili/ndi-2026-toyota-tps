import {
  DEFAULT_QUALITY_THRESHOLDS,
  validateThresholds,
  type QualityThresholds,
} from '../domain/quality-gate.js';

/**
 * Configuration d'exécution chargée depuis les variables d'environnement.
 * Aucun secret en dur n'est présent dans le code source.
 */
export interface AppEnvironmentConfig {
  readonly nodeEnv: 'development' | 'test' | 'production';
  readonly defaultLineName: string;
  readonly thresholds: QualityThresholds;
}

function parseNodeEnv(
  raw: string | undefined,
): 'development' | 'test' | 'production' {
  if (raw === 'production' || raw === 'test' || raw === 'development') {
    return raw;
  }
  return 'development';
}

function parseNumberOrDefault(
  raw: string | undefined,
  fallback: number,
  variableName: string,
): number {
  if (raw === undefined || raw.trim().length === 0) {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    throw new RangeError(
      `Environment variable ${variableName} must be a valid number.`,
    );
  }
  return parsed;
}

/**
 * Charge et valide la configuration applicative à partir d'un dictionnaire d'environnement.
 */
export function loadEnvironmentConfig(
  env: Readonly<Record<string, string | undefined>> = process.env,
): AppEnvironmentConfig {
  const rawLineName = env.TPS_LINE_NAME?.trim();
  const defaultLineName =
    rawLineName !== undefined && rawLineName.length > 0
      ? rawLineName
      : 'tmmf-main-line';

  const thresholds: QualityThresholds = {
    minCoveragePercent: parseNumberOrDefault(
      env.TPS_MIN_COVERAGE_PERCENT,
      DEFAULT_QUALITY_THRESHOLDS.minCoveragePercent,
      'TPS_MIN_COVERAGE_PERCENT',
    ),
    maxLintWarnings: parseNumberOrDefault(
      env.TPS_MAX_LINT_WARNINGS,
      DEFAULT_QUALITY_THRESHOLDS.maxLintWarnings,
      'TPS_MAX_LINT_WARNINGS',
    ),
    maxVulnerabilities: parseNumberOrDefault(
      env.TPS_MAX_VULNERABILITIES,
      DEFAULT_QUALITY_THRESHOLDS.maxVulnerabilities,
      'TPS_MAX_VULNERABILITIES',
    ),
  };

  validateThresholds(thresholds);

  return {
    nodeEnv: parseNodeEnv(env.NODE_ENV),
    defaultLineName,
    thresholds,
  };
}
