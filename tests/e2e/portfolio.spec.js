import { test, expect } from '@playwright/test';

test('English architecture demos, training project and bilingual résumé', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/?lang=en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('#en-biodaroo-training-suite')).toContainText('assessment');
  await expect(page.locator('#en-lyra-music-player')).toContainText('more than 300 installs');
  for (const [tab, title] of [['Message broker', 'Acknowledging'], ['Hardware bridge', 'printing']]) {
    await page.getByRole('button', { name: tab, exact: true }).click();
    await page.locator('.english .stepper-btn').last().click();
    await expect(page.locator('.english .narrative-title')).toContainText(title);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(375);
  }
  await page.getByRole('link', { name: 'Résumé' }).click();
  await expect(page.locator('.resume-en')).toContainText('employee learning platform');
  await expect(page.locator('.resume-en')).toContainText('Lyra Music Player');
  await expect(page.locator('.resume-en')).not.toContainText('Nava');
  expect(await page.evaluate(async () => {
    const faces = await document.fonts.load('400 16px "Inter CV"');
    return faces.some(face => face.status === 'loaded');
  })).toBe(true);
  await page.getByRole('button', { name: 'فارسی', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('.cv-document')).toBeVisible();
  await expect(page.locator('.cv-document')).toContainText('لایرا');
  await expect(page.locator('.cv-document')).not.toContainText('Nava');
});

test('Queue state survives direct project navigation and language changes', async ({ page }) => {
  await page.goto('/');
  await page.locator('.queue header button').click();
  await page.locator('.issue').click();
  await expect(page.locator('.readout')).toContainText('۱ در صف');

  await expect(page.locator('.masthead-actions [aria-keyshortcuts]')).toHaveCount(0);
  await page.locator('.hero-links button').click();
  await page.locator('#project-neuroflow-platform .work-toggle-btn').click();
  await expect(page.locator('.technology tbody tr').nth(2)).toContainText('.NET Worker Service');

  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('#en-sec-hero')).toContainText('people count on');
  await expect(page.locator('.readout')).toContainText('1 waiting');
  await page.getByRole('button', { name: 'فارسی', exact: true }).click();
  await expect(page.locator('.readout')).toContainText('۱ در صف');
  await page.locator('.queue header button').click();
  await expect(page.locator('.readout')).toContainText('۰ در صف');
});

test('All project edges highlight together and Lyra opens the new gallery', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.work-row');
  await expect(cards).toHaveCount(5);
  for (const card of await cards.all()) {
    await card.hover();
    const accent = await card.evaluate(el => getComputedStyle(el).getPropertyValue('--accent-ink').trim());
    const rgb = accent.match(/[a-f\d]{2}/gi).map(hex => parseInt(hex, 16)).join(', ');
    await expect(card).toHaveCSS('border', `1px solid rgb(${rgb})`);
  }
  const lyra = page.locator('#project-lyra-music-player');
  await expect(lyra).toContainText('بیش از ۳۰۰ نصب');
  await lyra.locator('.work-toggle-btn').click();
  await expect(lyra.locator('.technology tbody tr')).toHaveCount(4);
  const photos = lyra.locator('.thumbnails img');
  await expect(photos).toHaveCount(9);
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded();
    await photo.evaluate(img => img.decode());
  }
  await photos.last().click();
  await expect(lyra.locator('dialog img')).toHaveAttribute('src', /08_lyra_connect/);
  await page.keyboard.press('ArrowLeft');
  await expect(lyra.locator('dialog img')).toHaveAttribute('src', /00_hero_banner/);
  await page.keyboard.press('Escape');
  await expect(lyra.locator('dialog')).not.toBeVisible();
});

test('Lyra product page, portrait zoom, training gallery & mobile header height', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const headerHeight = await page.locator('.masthead').evaluate(el => el.getBoundingClientRect().height);
  expect(headerHeight).toBeLessThan(100);

  // Portrait lightbox opens & closes with Escape
  await page.locator('.masthead-avatar-link').click();
  await expect(page.locator('dialog.portrait')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.portrait')).not.toBeVisible();

  // Training gallery opens lightbox
  await page.locator('#project-biodaroo-training-suite .work-toggle-btn').click();
  const training = page.locator('#project-biodaroo-training-suite .training');
  await expect(training).toBeVisible();
  await training.locator('.shot-btn').first().click();
  await expect(training.locator('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(training.locator('dialog')).not.toBeVisible();

  // Dedicated /lyra/ route works in both languages
  await page.goto('/lyra/');
  await expect(page.locator('article.player')).toHaveAttribute('lang', 'fa');
  await expect(page.locator('article.player h1')).toContainText('لایرا');
  await page.locator('.lyra-gallery .thumbnails button').first().click();
  await expect(page.locator('.lyra-gallery dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('article.player')).toHaveAttribute('lang', 'en');
  await expect(page.locator('article.player h1')).toContainText('Lyra');

  // OG tags on home & /lyra/
  const lyraOg = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(lyraOg).toContain('/projects/lyra/share.jpg');
});

test('Project links reopen the selected work in both languages', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => { window.copiedUrl = text; } }
    });
  });
  for (const english of [false, true]) {
    await page.goto(english ? '/en/' : '/');
    const card = page.locator(english ? '#en-legacy-queue-systems' : '#project-legacy-queue-systems');
    await card.locator(english ? 'summary' : '.work-toggle-btn').first().click();
    await card.locator('.permalink').click();
    await expect(card.locator('.permalink')).toContainText('✓');
    const url = await page.evaluate(() => window.copiedUrl);
    expect(new URL(url).pathname + new URL(url).hash).toBe(english ? '/en/#en-legacy-queue-systems' : '/projects/legacy-queue-systems/');
    await page.goto('about:blank');
    await page.goto(url);
    await expect(english ? card : card.locator('.work-dossier')).toBeVisible();
    await expect(card).toBeInViewport();
  }
});
