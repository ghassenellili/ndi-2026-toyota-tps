import { describe, expect, it } from 'vitest';
import {
  formatAccessibilityLabel,
  formatHallLabel,
} from '../../../src/interface/museum/hall-presenter.js';

describe('Interface Museum — hall-presenter', () => {
  it('formats all thematic hall labels in French', () => {
    expect(formatHallLabel('CLIMATE_ENERGY')).toBe('Climat & Énergie');
    expect(formatHallLabel('HEALTH_LIFE')).toBe('Santé & Vivant');
    expect(formatHallLabel('SOLIDARITY_RIGHTS')).toBe('Solidarité & Droits');
    expect(formatHallLabel('SCIENCE_SPACE')).toBe('Sciences & Espace');
    expect(formatHallLabel('RESPONSIBLE_DIGITAL')).toBe(
      'Numérique Responsable',
    );
  });

  it('formats all accessibility feature labels in French', () => {
    expect(formatAccessibilityLabel('AUDIO_DESCRIPTION')).toBe(
      'Audio-description',
    );
    expect(formatAccessibilityLabel('EASY_TO_READ_FALC')).toBe(
      'Facile à lire (FALC)',
    );
    expect(formatAccessibilityLabel('SIGN_LANGUAGE')).toBe(
      'Langue des signes (LSF)',
    );
    expect(formatAccessibilityLabel('TACTILE_MODEL')).toBe('Maquette tactile');
  });
});
