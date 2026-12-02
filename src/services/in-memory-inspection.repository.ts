import type {
  InspectionReport,
  InspectionRepository,
} from '../domain/quality-gate.js';

/**
 * Adaptateur de persistance en mémoire (Services / Données).
 * Stocke des copies immuables des rapports d'inspection TPS.
 */
export class InMemoryInspectionRepository implements InspectionRepository {
  private readonly reports: InspectionReport[] = [];

  public save(report: InspectionReport): void {
    const snapshot: InspectionReport = {
      ...report,
      reasons: [...report.reasons],
      metrics: { ...report.metrics },
    };
    this.reports.push(snapshot);
  }

  public findAll(): readonly InspectionReport[] {
    return [...this.reports];
  }

  public findByLine(lineName: string): readonly InspectionReport[] {
    const normalized = lineName.trim();
    return this.reports.filter((report) => report.lineName === normalized);
  }
}
