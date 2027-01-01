import { expect, test } from '@playwright/test';

// Repères des maquettes La Traversée, en pixels CSS (x, y, largeur).
// Vérifier sur une première visite, avant toute reprise ou personnalisation.
type Box = [number, number, number];
const pages: { path: string; landmarks: [string, Box, Box][] }[] = [
  {
    path: '',
    landmarks: [
      ['.cover h1', [125, 140, 559], [21, 96, 347]],
      ['.action a', [125, 460, 293], [21, 298, 255]],
      ['.track summary', [125, 715, 357], [73, 673, 295]],
      ['.levels', [125, 969, 1190], [21, 1120, 347]],
    ],
  },
  {
    path: 'courses/ia-appliquee-metiers-tech/',
    landmarks: [
      ['.cover h1', [125, 118, 524], [21, 92, 347]],
      ['.action a', [125, 394, 211], [21, 318, 181]],
      ['[role=tablist]', [125, 628, 405], [21, 647, 347]],
      ['[role=tabpanel]:visible h3', [613, 533, 702], [21, 870, 347]],
      [
        '[role=tabpanel]:visible li:nth-child(4)',
        [613, 809, 702],
        [21, 1175, 347],
      ],
    ],
  },
  {
    path: 'lessons/ia-appliquee-metiers-tech/workflow-complet/',
    landmarks: [
      ['.ridge img', [140, 123, 325], [21, 93, 347]],
      ['.sidehead', [140, 267, 325], [21, 189, 347]],
      ['article:visible h1', [558, 181, 742], [21, 353, 347]],
      ['article:visible blockquote', [558, 434, 742], [21, 596, 347]],
      ['article:visible .answer', [558, 623, 742], [21, 808, 347]],
    ],
  },
];
for (const { path, landmarks } of pages) {
  for (const width of [1440, 390]) {
    test(`Maquette ${path || 'accueil'} à ${width}px`, async ({ page }) => {
      test.skip(
        process.env.TEST_DEV === '1',
        'La maquette correspond au catalogue publié.',
      );
      await page.setViewportSize({ width, height: width === 390 ? 844 : 940 });
      await page.goto('/formation-ia/' + path);
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      for (const [selector, desktop, mobile] of landmarks) {
        const expected = width === 390 ? mobile : desktop;
        const box = await page.locator(selector).first().boundingBox();
        expect(box, selector).not.toBeNull();
        [box!.x, box!.y, box!.width].forEach((value, i) => {
          expect
            .soft(
              Math.abs(value - expected[i]),
              selector + ' ' + ['x', 'y', 'width'][i] + ' = ' + value,
            )
            .toBeLessThanOrEqual(3);
        });
      }
    });
  }
}
