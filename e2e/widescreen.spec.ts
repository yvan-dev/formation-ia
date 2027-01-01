import { expect, test } from '@playwright/test';

const base = '/formation-ia/';
const course = 'ia-appliquee-metiers-tech';

for (const [width, height] of [
  [1920, 1080],
  [2560, 1080],
  [3397, 1336],
  [3840, 2160],
]) {
  test(`Cadrage et lecture à ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const path of ['', 'courses/' + course + '/']) {
      await page.goto(base + path);
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      const {
        x,
        y,
        width: w,
        height: h,
      } = (await page.locator('.hero').boundingBox())!;
      expect(x).toBe(0);
      expect(w).toBe(
        await page.evaluate(() => document.documentElement.clientWidth),
      );
      expect(y + h).toBeLessThan(height * 0.7);
      const art = (await page.locator('.hero img').boundingBox())!;
      expect(Math.abs(art.x + art.width - w)).toBeLessThan(1);
      // Au-delà de ce ratio, object-fit: cover coupe les personnages du refuge.
      expect(art.width / art.height).toBeLessThan(3.8);
      const title = (await page.locator('.cover h1').boundingBox())!;
      const section = (await page
        .locator('#programme, #curriculum')
        .boundingBox())!;
      expect(Math.abs(title.x - section.x)).toBeLessThan(1);
      await expect(page.locator('.action a')).toBeInViewport({ ratio: 1 });
      const stops = path
        ? page.getByRole('tab')
        : page.locator('.track summary');
      await expect(stops.nth(2)).toBeInViewport({ ratio: 1 });
    }

    for (const path of [
      'quiz-niveau/',
      'lessons/' + course + '/workflow-complet/',
    ]) {
      await page.goto(base + path);
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      const aside = page.locator('main aside');
      await expect(aside).toBeInViewport({ ratio: 1 });
      const column = page.locator('.body, .quiz-stage');
      const bounds = (await column.boundingBox())!;
      const rail = (await aside.boundingBox())!;
      expect(rail.x + rail.width).toBeLessThan(bounds.x);
      expect(Math.abs(rail.x + bounds.x + bounds.width - width)).toBeLessThan(
        2,
      );
      const fontSize = await column.evaluate((el) =>
        parseFloat(getComputedStyle(el).fontSize),
      );
      expect(fontSize).toBeGreaterThan(17);
      expect(bounds.width / fontSize).toBeLessThan(46);
      await expect(
        page.locator('.quiz-option, .answer').first(),
      ).toBeInViewport({ ratio: 1 });
    }
  });
}
