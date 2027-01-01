import { expect, test } from '@playwright/test';

const BASE = '/formation-ia';
const COURSE = `${BASE}/courses/ia-appliquee-metiers-tech`;

test('controls wait for the scripts that handle the first interaction', async ({
  page,
}) => {
  for (const [path, selector] of [
    [BASE + '/quiz-niveau/', 'input[type=radio]'],
    [COURSE + '/', '[role=tab]'],
    [BASE + '/lessons/ia-appliquee-metiers-tech/workflow-complet/', '.answer'],
  ]) {
    let resume!: () => void;
    const scripts = new Promise<void>((resolve) => {
      resume = resolve;
    });
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() === 'script') await scripts;
      await route.continue();
    });
    try {
      await page.goto(path, { waitUntil: 'commit' });
      await expect(page.locator(selector).first()).toBeDisabled();
    } finally {
      resume();
    }
    await expect(page.locator(selector).first()).toBeEnabled();
    await page.unrouteAll({ behavior: 'wait' });
  }
});

test('navigation and light default persist on mobile', async ({ page }) => {
  await page.goto(BASE + '/');
  await expect(page.locator('.brand')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: /Basculer/ }).click();
  await page.getByRole('link', { name: 'Programme', exact: true }).click();
  await expect(page.locator('#programme')).toBeInViewport();
  await page.getByRole('link', { name: 'Consulter la formation' }).click();
  await expect(page.locator('.links [aria-current]')).toHaveText('Programme');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('link', { name: 'Quiz', exact: true }).click();
  await expect(page.locator('.links [aria-current]')).toHaveAccessibleName(
    'Quiz',
  );
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
test('module deep links and maturity goals', async ({ page }) => {
  await page.goto(BASE + '/');
  await expect(page.locator('.levels details[open]')).toContainText(
    'Agent guidé',
  );
  await page.locator('.levels summary').last().click();
  await expect(page.locator('.levels details[open]')).toContainText(
    'Long terme',
  );
  await page.locator('.track summary').nth(1).click();
  await page.locator('.module-row').nth(1).click();
  await expect(page.locator('#module-2')).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('#panel-1')).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#module-3')).toHaveAttribute(
    'aria-selected',
    'true',
  );
});
test('keyboard controls reach the quiz and the native radio choices', async ({
  page,
}) => {
  await page.goto(`${BASE}/quiz-niveau`);
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Aller au contenu' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  const choices = page.getByRole('radio');
  await choices.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(choices.nth(1)).toBeChecked();
  await page.getByRole('button', { name: /Continuer/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.quiz-meta')).toContainText('Question 2 / 10');
});

for (const points of [0, 1, 2, 3, 4]) {
  test(`complete quiz preserves the level ${points + 1} diagnostic, plan and stored score`, async ({
    page,
  }) => {
    await page.goto(`${BASE}/quiz-niveau`);
    await expect(
      page.getByRole('button', { name: /Continuer/ }),
    ).toBeDisabled();
    for (let question = 0; question < 10; question++) {
      await page.getByRole('radio').nth(points).check();
      await page
        .getByRole('button', { name: /Continuer|Voir mon niveau/ })
        .click();
    }
    await expect(page.locator('#quiz-result-title')).toContainText(
      `Niveau ${points + 1}`,
    );
    await expect(page.locator('.quiz-diagnostic p')).toHaveCount(2);
    await expect(page.locator('.quiz-plan li')).toHaveCount(3);
    await expect(page.locator('.quiz-recommendation')).not.toBeEmpty();
    const destination = await page
      .getByRole('link', { name: 'Commencer la leçon' })
      .getAttribute('href');
    expect(destination).toMatch(/^\/formation-ia\/lessons\//);
    expect((await page.request.get(destination!)).status()).toBe(200);
    expect(
      await page.evaluate(() => localStorage.getItem('placement_quiz_level')),
    ).toBe(String(points + 1));
    expect(
      await page.evaluate(() => localStorage.getItem('placement_quiz_score')),
    ).toBe(String(points * 25));
    await page.getByRole('button', { name: 'Refaire le quiz' }).click();
    await expect(page.locator('.quiz-meta')).toContainText('Question 1 / 10');
    await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  });
}

test('corrupt and duplicate progress cannot break or overstate the curriculum', async ({
  page,
}) => {
  await page.goto(COURSE);
  await page.evaluate(() =>
    localStorage.setItem('progress_ia-appliquee-metiers-tech', '{invalid'),
  );
  await page.reload();
  await expect(page.locator('#progress-text')).toHaveText(
    '0 / ' + (await page.locator('[data-lesson-item]').count()) + ' leçons',
  );
  const slug = await page
    .locator('[data-lesson-item]')
    .first()
    .getAttribute('data-lesson-item');
  await page.evaluate(
    (slug) =>
      localStorage.setItem(
        'progress_ia-appliquee-metiers-tech',
        JSON.stringify([slug, slug, 'unpublished', null]),
      ),
    slug,
  );
  await page.reload();
  await expect(page.locator('#progress-text')).toHaveText(
    '1 / ' + (await page.locator('[data-lesson-item]').count()) + ' leçons',
  );
});

test('all views fit narrow screens, tablets and desktop in both themes', async ({
  page,
}) => {
  for (const theme of ['dark', 'light']) {
    for (const route of [
      `${BASE}/`,
      COURSE,
      `${BASE}/lessons/ia-appliquee-metiers-tech/plan-first`,
      `${BASE}/quiz-niveau`,
    ]) {
      await page.goto(route);
      await page.evaluate((theme) => {
        localStorage.setItem('aot-theme', theme);
        document.documentElement.dataset.theme = theme;
      }, theme);
      for (const [width, height] of [
        [320, 900],
        [360, 900],
        [390, 900],
        [768, 900],
        [1024, 900],
        [1440, 900],
        [1920, 1080],
        [2560, 1080],
        [3397, 1336],
        [3840, 2160],
      ]) {
        await page.setViewportSize({ width, height });
        const size = await page.evaluate(() => ({
          content: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
        }));
        expect(
          size.content,
          `${route} ${theme} ${width}px`,
        ).toBeLessThanOrEqual(size.viewport);
      }
    }
  }
});

test('storage failures leave lesson completion retryable and the quiz result readable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Storage unavailable', 'QuotaExceededError');
    };
  });
  await page.goto(`${BASE}/lessons/ia-appliquee-metiers-tech/plan-first`);
  await page.locator('.exercise:visible .answer').first().click();
  await expect(page.locator('#save-error')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Réessayer' })).toBeEnabled();
  await page.goto(BASE + '/quiz-niveau');
  for (let question = 0; question < 10; question++) {
    await page.getByRole('radio').first().check();
    await page
      .getByRole('button', { name: /Continuer|Voir mon niveau/ })
      .click();
  }
  await expect(page.locator('#quiz-result-title')).toContainText('Niveau 1');
  await expect(page.locator('.storage-error')).toContainText(
    'empêche son enregistrement',
  );
});
