import { MuseumCuratorService } from '../../services/museum/museum-curator.service.js';
import {
  renderMuseumPageHtml,
  type MuseumRenderOptions,
} from './museum-page.renderer.js';

/**
 * Construit le rendu HTML5 complet du Musée des Réussites de l'Humanité (2006–2046).
 */
export function buildMuseumHtmlSnapshot(
  options: MuseumRenderOptions = {},
): string {
  const curator = new MuseumCuratorService();
  return renderMuseumPageHtml(curator.listExhibits(), options);
}
