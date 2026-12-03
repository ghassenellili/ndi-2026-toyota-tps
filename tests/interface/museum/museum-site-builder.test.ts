import { describe, expect, it } from 'vitest';
import { buildMuseumHtmlSnapshot } from '../../../src/interface/museum/museum-site-builder.js';

describe('Interface Museum — buildMuseumHtmlSnapshot', () => {
  it('renders standard and FALC museum HTML snapshots', () => {
    const standardHtml = buildMuseumHtmlSnapshot();
    expect(standardHtml).toContain("Musée des Réussites de l'Humanité");
    expect(standardHtml).toContain('mode-standard');

    const falcHtml = buildMuseumHtmlSnapshot({
      falcMode: true,
      highContrast: true,
    });
    expect(falcHtml).toContain('mode-falc contrast-high');
  });
});
