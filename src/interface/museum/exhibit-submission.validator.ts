import { z } from 'zod';
import {
  MAX_MUSEUM_YEAR,
  MIN_MUSEUM_YEAR,
  type HumanityExhibit,
} from '../../domain/museum/exhibit.js';

const thematicHallSchema = z.enum([
  'CLIMATE_ENERGY',
  'HEALTH_LIFE',
  'SOLIDARITY_RIGHTS',
  'SCIENCE_SPACE',
  'RESPONSIBLE_DIGITAL',
]);

const durationTypeSchema = z.enum(['PERMANENT', 'EPHEMERAL']);

const accessibilityFeatureSchema = z.enum([
  'AUDIO_DESCRIPTION',
  'EASY_TO_READ_FALC',
  'SIGN_LANGUAGE',
  'TACTILE_MODEL',
]);

const exhibitSubmissionSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  year: z.number().int().min(MIN_MUSEUM_YEAR).max(MAX_MUSEUM_YEAR),
  hall: thematicHallSchema,
  durationType: durationTypeSchema,
  isUnusualCollection: z.boolean(),
  summary: z.string().trim().min(1),
  impactMetric: z.string().trim().min(1),
  estimatedMinutes: z.number().int().positive(),
  accessibility: z.array(accessibilityFeatureSchema).min(1),
});

/**
 * Poka-Yoke citoyen : valide par schéma Zod toute proposition d'œuvre 2006–2046
 * soumise par un visiteur avant son enregistrement au Musée.
 */
export function parseVisitorExhibitSubmission(
  payload: unknown,
): HumanityExhibit {
  const parsed = exhibitSubmissionSchema.parse(payload);
  return {
    ...parsed,
    accessibility: [...new Set(parsed.accessibility)],
  };
}
