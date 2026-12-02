import { randomUUID } from 'node:crypto';
import {
  DEFAULT_QUALITY_THRESHOLDS,
  evaluateQualityGate,
  validateThresholds,
  type InspectionMetrics,
  type InspectionReport,
  type InspectionRepository,
  type QualityThresholds,
} from '../domain/quality-gate.js';

/**
 * Synthèse Kaizen mesurant l'amélioration continue d'une ligne logicielle.
 */
export interface KaizenSummary {
  readonly totalInspections: number;
  readonly greenCount: number;
  readonly andonStopCount: number;
  readonly complianceRatePercent: number;
  readonly averageCoveragePercent: number;
}

/**
 * Dépendances injectables du service applicatif Kaizen.
 */
export interface KaizenServiceDependencies {
  readonly repository: InspectionRepository;
  readonly thresholds?: QualityThresholds;
  readonly generateId?: () => string;
  readonly nowIso?: () => string;
}

/**
 * Service applicatif orchestrant les inspections Jidoka et le suivi Kaizen.
 */
export class KaizenInspectionService {
  private readonly repository: InspectionRepository;
  private readonly thresholds: QualityThresholds;
  private readonly generateId: () => string;
  private readonly nowIso: () => string;

  public constructor(dependencies: KaizenServiceDependencies) {
    const configuredThresholds =
      dependencies.thresholds ?? DEFAULT_QUALITY_THRESHOLDS;
    validateThresholds(configuredThresholds);

    this.repository = dependencies.repository;
    this.thresholds = configuredThresholds;
    this.generateId = dependencies.generateId ?? ((): string => randomUUID());
    this.nowIso =
      dependencies.nowIso ?? ((): string => new Date().toISOString());
  }

  public inspectCommit(metrics: InspectionMetrics): InspectionReport {
    const report = evaluateQualityGate(metrics, this.thresholds, {
      id: this.generateId(),
      timestamp: this.nowIso(),
    });
    this.repository.save(report);
    return report;
  }

  public getKaizenSummary(lineName?: string): KaizenSummary {
    const reports =
      lineName !== undefined
        ? this.repository.findByLine(lineName)
        : this.repository.findAll();

    const totalInspections = reports.length;
    if (totalInspections === 0) {
      return {
        totalInspections: 0,
        greenCount: 0,
        andonStopCount: 0,
        complianceRatePercent: 100,
        averageCoveragePercent: 0,
      };
    }

    const greenCount = reports.filter((item) => item.status === 'GREEN').length;
    const andonStopCount = totalInspections - greenCount;
    const totalCoverage = reports.reduce(
      (sum, item) => sum + item.metrics.coveragePercent,
      0,
    );

    return {
      totalInspections,
      greenCount,
      andonStopCount,
      complianceRatePercent:
        Math.round((greenCount / totalInspections) * 10_000) / 100,
      averageCoveragePercent:
        Math.round((totalCoverage / totalInspections) * 100) / 100,
    };
  }
}
