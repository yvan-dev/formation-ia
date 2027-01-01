import { expect, test } from '@playwright/test';

test.skip(
  process.env.TEST_DEV === '1',
  'Les captures utilisent le catalogue publié.',
);

for (const [width, height] of [
  [390, 844],
  [768, 1024],
  [1440, 940],
  [1920, 1080],
  [2560, 1080],
  [3397, 1336],
  [3840, 2160],
]) {
  test.describe(`Bandeaux ${width} × ${height}`, () => {
    // Conserver les dimensions CSS réelles, limiter le poids des PNG sur grand écran.
    test.use({
      viewport: { width, height },
      deviceScaleFactor: width > 1440 ? 0.5 : 1,
    });
    for (const [name, path] of [
      ['accueil', ''],
      ['formation', 'courses/ia-appliquee-metiers-tech/'],
    ]) {
      test(name, async ({ page }) => {
        await page.goto('/formation-ia/' + path);
        const hero = page.locator('.hero');
        await hero.locator('img').evaluate(async (img: HTMLImageElement) => {
          await img.decode();
          await document.fonts.ready;
        });
        const themes = [390, 1440, 3397].includes(width)
          ? ['light', 'dark']
          : ['light'];
        for (const theme of themes) {
          if (theme === 'dark') await page.locator('#theme-toggle').click();
          await expect(page.locator('html')).toHaveAttribute(
            'data-theme',
            theme,
          );
          await expect(hero).toHaveScreenshot(`${name}-${width}-${theme}.png`, {
            animations: 'disabled',
            scale: 'device',
            threshold: 0.2,
            maxDiffPixelRatio: 0.004,
            timeout: 15000,
          });
          // Un raccord de quelques pixels peut passer sous le seuil du bandeau entier.
          if (width === 3397 && theme === 'dark') {
            const { y } = (await hero.boundingBox())!;
            await expect(page).toHaveScreenshot(`${name}-raccord.png`, {
              clip: { x: 0, y: Math.ceil(y), width: 240, height: 40 },
              scale: 'device',
              maxDiffPixels: 10,
              timeout: 15000,
            });
          }
        }
      });
    }
  });
}
