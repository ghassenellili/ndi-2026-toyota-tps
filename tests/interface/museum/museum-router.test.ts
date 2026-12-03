import { describe, expect, it } from 'vitest';
import { MuseumRouter } from '../../../src/interface/museum/museum-router.js';

describe('Interface Museum — MuseumRouter', () => {
  it('serves accessible HTML page on GET / with FALC and contrast options', () => {
    const router = new MuseumRouter();
    const res = router.handle({
      method: 'GET',
      path: '/',
      query: { falc: 'true', contrast: 'high' },
    });

    expect(res.status).toBe(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.body).toContain('class="mode-falc contrast-high"');
  });

  it('serves exhibits search, analytics, and quiz endpoints on GET', () => {
    const router = new MuseumRouter();

    const exhibitsRes = router.handle({
      method: 'GET',
      path: '/api/exhibits',
      query: { q: 'Arche' },
    });
    expect(exhibitsRes.status).toBe(200);
    expect(exhibitsRes.body).toHaveLength(1);

    const allExhibitsRes = router.handle({
      method: 'GET',
      path: '/api/exhibits',
    });
    expect(allExhibitsRes.status).toBe(200);
    expect(allExhibitsRes.body).toHaveLength(5);

    const analyticsRes = router.handle({
      method: 'GET',
      path: '/api/analytics',
    });
    expect(analyticsRes.status).toBe(200);

    const quizRes = router.handle({
      method: 'GET',
      path: '/api/quiz',
    });
    expect(quizRes.status).toBe(200);

    const notFound = router.handle({ method: 'GET', path: '/unknown' });
    expect(notFound.status).toBe(404);
  });

  it('handles POST /api/exhibits and POST /api/capsule with Poka-Yoke validation and 404 fallback', () => {
    const router = new MuseumRouter();

    const validExhibitPayload = {
      id: 'ex-2045-fusion',
      title: 'Énergie Propre Abondante',
      year: 2045,
      hall: 'CLIMATE_ENERGY',
      durationType: 'PERMANENT',
      isUnusualCollection: false,
      summary: 'Production énergétique décarbonée mondiale.',
      impactMetric: '100% d’électricité bas-carbone',
      estimatedMinutes: 15,
      accessibility: ['EASY_TO_READ_FALC'],
    };

    const createdRes = router.handle({
      method: 'POST',
      path: '/api/exhibits',
      body: validExhibitPayload,
    });
    expect(createdRes.status).toBe(201);

    const duplicateRes = router.handle({
      method: 'POST',
      path: '/api/exhibits',
      body: validExhibitPayload,
    });
    expect(duplicateRes.status).toBe(400);

    const invalidZodRes = router.handle({
      method: 'POST',
      path: '/api/exhibits',
      body: { id: '' },
    });
    expect(invalidZodRes.status).toBe(400);

    const capsuleRes = router.handle({
      method: 'POST',
      path: '/api/capsule',
      body: {
        id: 'cap-10',
        authorName: 'Nadia',
        targetYear: 2046,
        favoriteHall: 'SCIENCE_SPACE',
        message: 'Bravo à toute l’humanité !',
      },
    });
    expect(capsuleRes.status).toBe(201);

    const badCapsuleRes = router.handle({
      method: 'POST',
      path: '/api/capsule',
      body: {
        id: 'cap-bad',
        authorName: '',
        targetYear: 2046,
        favoriteHall: 'SCIENCE_SPACE',
        message: 'Test',
      },
    });
    expect(badCapsuleRes.status).toBe(400);

    const postNotFound = router.handle({ method: 'POST', path: '/nope' });
    expect(postNotFound.status).toBe(404);
  });
});
