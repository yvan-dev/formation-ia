import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import course from '../src/content/courses/ia-appliquee-metiers-tech.json' with { type: 'json' };
const root = '/formation-ia/';
const id = 'ia-appliquee-metiers-tech';
const url = root + 'lessons/' + id + '/';
const program = root + 'courses/' + id + '/';
const dev = process.env.TEST_DEV === '1';
const modules = course.modules.filter((m, i) => dev || (m.released ?? i < 3));
const lessons = modules.flatMap((m) => m.lessons);
const workshops: Record<string, { key: number; sim?: boolean }[]> =
  Object.assign(
    {},
    ...readdirSync('src/workshops')
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(readFileSync('src/workshops/' + f, 'utf8'))),
  );
test('catalog, direct URLs and sidebar obey publication policy', async ({
  page,
  request,
}) => {
  expect(Object.keys(workshops).sort()).toEqual(
    course.modules.flatMap((m) => m.lessons.map((l) => l.slug)).sort(),
  );
  await page.goto(program);
  await expect(page.getByRole('tab')).toHaveCount(modules.length);
  await expect(page.locator('[data-lesson-item]')).toHaveCount(lessons.length);
  await page.goto(url + lessons.at(-1)!.slug + '/');
  await expect(page.locator('[data-lesson-slug]')).toHaveCount(lessons.length);
  await expect(page.locator('.neighbors')).not.toContainText('Leçon suivante');
  for (const l of course.modules
    .filter((m) => !m.released)
    .flatMap((m) => m.lessons)) {
    const response = await request.get(url + l.slug + '/');
    expect(response.status(), l.slug).toBe(dev ? 200 : 404);
  }
});
for (const { slug } of lessons)
  test('complete ' + slug, async ({ page }) => {
    const issues: string[] = [];
    page.on('pageerror', (e) => issues.push(e.message));
    await page.setViewportSize({ width: 320, height: 780 });
    await page.goto(url + slug + '/');
    const steps = workshops[slug],
      active = page.locator('.exercise[data-key]:visible');
    const fits = async () =>
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
    await expect(page.locator('#steps button')).toHaveCount(steps.length);
    for (const [i, s] of steps.entries()) {
      await expect(page.locator('#step-index')).toHaveText(
        'Étape ' + (i + 1) + ' sur ' + steps.length,
      );
      await fits();
      if (s.sim) {
        await expect(active.locator('.answer').first()).toBeHidden();
        for (const b of await page.locator('.model button').all()) {
          await b.click();
          await b.click();
        }
        await expect(page.locator('output')).toHaveText(['0', '1']);
        await page.locator('.reset button').click();
        await expect(page.locator('output')).toHaveText(['2', '2']);
        for (const b of await page.locator('.model button').all()) {
          await b.click();
          await b.click();
        }
      }
      const answers = active.locator('.answer');
      await answers.nth((s.key + 1) % 3).click();
      await expect(active.locator('.response:visible')).toContainText(
        'Essaie encore',
      );
      await expect(active.locator('.forward')).toBeHidden();
      await fits();
      await answers.nth(s.key).click();
      await expect(active.locator('.response:visible')).toContainText(
        'Bien vu',
      );
      await fits();
      if (i === 0) {
        await page.reload();
        await expect(page.locator('#count')).toHaveText(
          '1 sur ' + steps.length,
        );
      }
      await active.locator('.forward').click();
    }
    await expect(page.locator('#summary')).toBeVisible();
    await expect(page.locator('.recap li')).toHaveCount(steps.length);
    await page.locator('.reading>summary').click();
    await expect(page.locator('.lesson-practice')).toBeVisible();
    await fits();
    await page.reload();
    await expect(page.locator('#summary')).toBeVisible();
    await page.locator('.other summary').click();
    await expect(page.locator('.other [aria-current]')).toHaveAttribute(
      'data-completed',
      'true',
    );
    await page.locator('#restart').click();
    await expect(page.locator('#count')).toHaveText('0 sur ' + steps.length);
    await page.goto(program);
    await expect(page.locator('#progress-text')).toHaveText(
      '1 / ' + lessons.length + ' leçons',
    );
    await expect(
      page.locator('[data-lesson-item="' + slug + '"]'),
    ).toHaveAttribute('data-completed', 'true');
    expect(issues).toEqual([]);
  });
test('resume a partly completed lesson and keep mobile step controls usable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url + 'workflow-complet/');
  await page.locator('#menu').click();
  await page.locator('#steps button').nth(2).click();
  await page.goto(program);
  await page.getByRole('link', { name: 'Reprendre ma leçon' }).click();
  await expect(page.locator('#step-index')).toContainText('3 sur 7');
  await page.locator('.exercise:visible .previous').click();
  await expect(page.locator('#step-index')).toContainText('2 sur 7');
});
