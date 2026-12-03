import type { HumanityExhibit } from '../../domain/museum/exhibit.js';
import { computeMuseumAnalytics } from '../../services/museum/museum-analytics.service.js';
import {
  formatAccessibilityLabel,
  formatHallLabel,
} from './hall-presenter.js';
import { escapeHtml } from './html-escape.js';

export interface MuseumRenderOptions {
  readonly falcMode?: boolean;
  readonly highContrast?: boolean;
}

function renderExhibitCard(exhibit: HumanityExhibit): string {
  const durationBadge =
    exhibit.durationType === 'PERMANENT'
      ? 'Exposition permanente'
      : 'Exposition éphémère';
  const unusualBadge = exhibit.isUnusualCollection
    ? ' · Collection insolite'
    : '';
  const accessibilityTags = exhibit.accessibility
    .map((item) => `<li>${escapeHtml(formatAccessibilityLabel(item))}</li>`)
    .join('');

  return [
    `<article class="exhibit-card" data-year="${String(exhibit.year)}">`,
    `<h2>${String(exhibit.year)} — ${escapeHtml(exhibit.title)}</h2>`,
    `<p class="meta">${escapeHtml(formatHallLabel(exhibit.hall))} · ${durationBadge}${unusualBadge}</p>`,
    `<p>${escapeHtml(exhibit.summary)}</p>`,
    `<p class="impact"><strong>Impact 2046 :</strong> ${escapeHtml(exhibit.impactMetric)}</p>`,
    `<ul aria-label="Dispositifs d'accessibilité">${accessibilityTags}</ul>`,
    `</article>`,
  ].join('\n');
}

/**
 * Génère une page HTML5 accessible (RGAA/WCAG) du Musée des Réussites de l'Humanité (2006–2046).
 */
export function renderMuseumPageHtml(
  exhibits: readonly HumanityExhibit[],
  options: MuseumRenderOptions = {},
): string {
  const analytics = computeMuseumAnalytics(exhibits);
  const bodyClasses = [
    options.falcMode === true ? 'mode-falc' : 'mode-standard',
    options.highContrast === true ? 'contrast-high' : 'contrast-standard',
  ].join(' ');
  const introText =
    options.falcMode === true
      ? 'Bienvenue en 2046. Ce musée gratuit présente les grandes réussites humaines de 2006 à 2046.'
      : "De retour d'un voyage en 2046, explorez quarante ans de réussites humaines ouvertes à toutes et tous.";

  const cardsHtml = exhibits.map(renderExhibitCard).join('\n');

  return [
    '<!DOCTYPE html>',
    '<html lang="fr">',
    '<head>',
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    "<title>Musée des Réussites de l'Humanité (2006–2046)</title>",
    '</head>',
    `<body class="${bodyClasses}">`,
    '<header role="banner">',
    "<h1>Musée des Réussites de l'Humanité (2006–2046)</h1>",
    `<p>${escapeHtml(introText)}</p>`,
    `<p class="stats">${String(analytics.totalExhibits)} œuvres · ${String(analytics.unusualCount)} collections insolites · ${String(analytics.totalVisitMinutes)} min de visite</p>`,
    '</header>',
    '<main role="main">',
    cardsHtml,
    '</main>',
    '</body>',
    '</html>',
  ].join('\n');
}
