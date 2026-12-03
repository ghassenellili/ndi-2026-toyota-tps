import type {
  AccessibilityFeature,
  ThematicHall,
} from '../../domain/museum/exhibit.js';

const HALL_LABELS: Readonly<Record<ThematicHall, string>> = {
  CLIMATE_ENERGY: 'Climat & Énergie',
  HEALTH_LIFE: 'Santé & Vivant',
  SOLIDARITY_RIGHTS: 'Solidarité & Droits',
  SCIENCE_SPACE: 'Sciences & Espace',
  RESPONSIBLE_DIGITAL: 'Numérique Responsable',
};

const ACCESSIBILITY_LABELS: Readonly<Record<AccessibilityFeature, string>> = {
  AUDIO_DESCRIPTION: 'Audio-description',
  EASY_TO_READ_FALC: 'Facile à lire (FALC)',
  SIGN_LANGUAGE: 'Langue des signes (LSF)',
  TACTILE_MODEL: 'Maquette tactile',
};

/**
 * Retourne le libellé francophone accessible d'une salle thématique.
 */
export function formatHallLabel(hall: ThematicHall): string {
  return HALL_LABELS[hall];
}

/**
 * Retourne le libellé francophone d'un dispositif d'accessibilité.
 */
export function formatAccessibilityLabel(
  feature: AccessibilityFeature,
): string {
  return ACCESSIBILITY_LABELS[feature];
}
