import { describe, expect, it } from 'vitest';
import { CURATED_2046_EXHIBITS } from '../../../src/services/museum/museum-curator.service.js';
import { renderMuseumPageHtml } from '../../../src/interface/museum/museum-page.renderer.js';

describe('Interface Museum — renderMuseumPageHtml', () => {
  it('renders accessible HTML5 with permanent, ephemeral, and unusual exhibits', () => {
    const html = renderMuseumPageHtml(CURATED_2046_EXHIBITS);

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('class="mode-standard contrast-standard"');
    expect(html).toContain('Exposition permanente');
    expect(html).toContain('Exposition éphémère · Collection insolite');
    expect(html).toContain('5 œuvres · 2 collections insolites');
  });

  it('supports FALC easy-to-read and high-contrast accessibility modes', () => {
    const html = renderMuseumPageHtml(CURATED_2046_EXHIBITS, {
      falcMode: true,
      highContrast: true,
    });

    expect(html).toContain('class="mode-falc contrast-high"');
    expect(html).toContain('Bienvenue en 2046. Ce musée gratuit');
  });
});
