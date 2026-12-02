import type {
  InspectionMetrics,
  InspectionReport,
} from '../domain/quality-gate.js';
import type {
  KaizenInspectionService,
  KaizenSummary,
} from '../services/kaizen-inspection.service.js';

/**
 * Réponse structurée produite par le contrôleur Andon.
 */
export interface AndonControllerResponse {
  readonly exitCode: 0 | 1;
  readonly banner: string;
  readonly report: InspectionReport;
  readonly summary: KaizenSummary;
}

/**
 * Couche Interface : pilote la présentation des inspections Quality Gate TPS
 * sans contenir de logique métier ni d'accès direct au stockage.
 */
export class AndonController {
  private readonly service: KaizenInspectionService;

  public constructor(service: KaizenInspectionService) {
    this.service = service;
  }

  public handleInspection(metrics: InspectionMetrics): AndonControllerResponse {
    const report = this.service.inspectCommit(metrics);
    const summary = this.service.getKaizenSummary(report.lineName);

    if (report.status === 'GREEN') {
      return {
        exitCode: 0,
        banner: `[GREEN] Line "${report.lineName}" (${report.commitSha}) passed Quality Gate — Compliance: ${String(summary.complianceRatePercent)}%`,
        report,
        summary,
      };
    }

    const details = report.reasons.join(' | ');
    return {
      exitCode: 1,
      banner: `[ANDON_STOP] Line "${report.lineName}" (${report.commitSha}) halted: ${details}`,
      report,
      summary,
    };
  }
}
