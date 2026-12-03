import { ZodError } from 'zod';
import {
  CURATED_2046_QUIZ,
  evaluateMuseumQuiz,
} from '../../domain/museum/museum-quiz.js';
import {
  TimeCapsuleGuestbook,
  type TimeCapsuleEntry,
} from '../../domain/museum/time-capsule-guestbook.js';
import { computeMuseumAnalytics } from '../../services/museum/museum-analytics.service.js';
import { MuseumCuratorService } from '../../services/museum/museum-curator.service.js';
import { searchMuseumExhibits } from '../../services/museum/museum-search.service.js';
import { parseVisitorExhibitSubmission } from './exhibit-submission.validator.js';
import { renderMuseumPageHtml } from './museum-page.renderer.js';

/**
 * Requête HTTP abstraite (sans couplage réseau ou transport).
 */
export interface MuseumRouterRequest {
  readonly method: 'GET' | 'POST';
  readonly path: string;
  readonly query?: Readonly<Record<string, string | undefined>>;
  readonly body?: unknown;
}

/**
 * Réponse HTTP structurée incluant des en-têtes de sécurité par défaut.
 */
export interface MuseumRouterResponse {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: unknown;
}

const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'x-content-type-options': 'nosniff',
  'cache-control': 'no-store',
};

function jsonResponse(status: number, body: unknown): MuseumRouterResponse {
  return {
    status,
    headers: {
      ...SECURITY_HEADERS,
      'content-type': 'application/json; charset=utf-8',
    },
    body,
  };
}

function htmlResponse(status: number, html: string): MuseumRouterResponse {
  return {
    status,
    headers: {
      ...SECURITY_HEADERS,
      'content-type': 'text/html; charset=utf-8',
    },
    body: html,
  };
}

/**
 * Routeur applicatif du Musée des Réussites de l'Humanité (2006–2046).
 */
export class MuseumRouter {
  private readonly curator: MuseumCuratorService;
  private readonly guestbook: TimeCapsuleGuestbook;

  public constructor(
    curator: MuseumCuratorService = new MuseumCuratorService(),
    guestbook: TimeCapsuleGuestbook = new TimeCapsuleGuestbook(),
  ) {
    this.curator = curator;
    this.guestbook = guestbook;
  }

  public handle(request: MuseumRouterRequest): MuseumRouterResponse {
    if (request.method === 'GET') {
      return this.handleGet(request);
    }
    return this.handlePost(request);
  }

  private handleGet(request: MuseumRouterRequest): MuseumRouterResponse {
    if (request.path === '/') {
      const html = renderMuseumPageHtml(this.curator.listExhibits(), {
        falcMode: request.query?.falc === 'true',
        highContrast: request.query?.contrast === 'high',
      });
      return htmlResponse(200, html);
    }

    if (request.path === '/api/exhibits') {
      const queryText = request.query?.q;
      const exhibits = searchMuseumExhibits(
        this.curator.listExhibits(),
        queryText !== undefined ? { query: queryText } : {},
      );
      return jsonResponse(200, exhibits);
    }

    if (request.path === '/api/analytics') {
      return jsonResponse(
        200,
        computeMuseumAnalytics(this.curator.listExhibits()),
      );
    }

    if (request.path === '/api/quiz') {
      return jsonResponse(200, {
        questions: CURATED_2046_QUIZ,
        sampleEvaluation: evaluateMuseumQuiz('Visiteur', CURATED_2046_QUIZ, []),
      });
    }

    return jsonResponse(404, { error: 'Route not found.' });
  }

  private handlePost(request: MuseumRouterRequest): MuseumRouterResponse {
    if (request.path === '/api/exhibits') {
      try {
        const exhibit = parseVisitorExhibitSubmission(request.body);
        const created = this.curator.registerExhibit(exhibit);
        return jsonResponse(201, created);
      } catch (error: unknown) {
        const message =
          error instanceof ZodError
            ? 'Invalid exhibit submission payload.'
            : (error as Error).message;
        return jsonResponse(400, { error: message });
      }
    }

    if (request.path === '/api/capsule') {
      try {
        const saved = this.guestbook.addEntry(request.body as TimeCapsuleEntry);
        return jsonResponse(201, saved);
      } catch (error: unknown) {
        return jsonResponse(400, { error: (error as Error).message });
      }
    }

    return jsonResponse(404, { error: 'Route not found.' });
  }
}
