import { test, expect } from '@playwright/test';

test('Editorial Portfolio: Themes, Audio Mute, Projects, Lyra Gallery & Resume', async ({ page }) => {
  await page.goto('/');

  // 1. Masthead avatar, name & Hero CTAs
  await expect(page.locator('.masthead-name')).toContainText('علیرضا لطفی مقدم');
  await expect(page.locator('.masthead-avatar')).toBeVisible();
  await page.locator('.masthead-avatar').evaluate(img => img.decode());
  await expect(page.locator('.masthead-avatar')).toHaveJSProperty('currentSrc', new URL('/Damoon-d.webp', page.url()).href);
  await expect(page.locator('.specialty')).toContainText('.NET');

  // 2. Audio mute toggle persists state
  const muteBtn = page.locator('.mute-toggle');
  await expect(muteBtn).toHaveAttribute('aria-pressed', 'false');
  await muteBtn.click();
  await expect(muteBtn).toHaveAttribute('aria-pressed', 'true');

  // 3. 3-way Theme toggle cycles cleanly
  const themeBtn = page.locator('.theme-toggle');
  const initialTheme = await page.locator('html').getAttribute('data-theme');
  await themeBtn.click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', initialTheme);

  // 4. Expand Project 01 and verify realistic on-premise branch copy & RTL pipeline
  const firstProject = page.locator('#project-legacy-queue-systems');
  await firstProject.locator('.work-row-main').click();
  await expect(firstProject.locator('.work-dossier')).toBeVisible();
  await expect(firstProject).toContainText('On-Premise');
  await expect(firstProject.locator('.technology')).toContainText('WPF');

  // 5. Expand Lyra Project (03), open Lightbox via keyboard/click, and close with Escape
  const lyraProject = page.locator('#project-lyra-music-player');
  await lyraProject.locator('.work-row-main').click();
  await expect(lyraProject.locator('.lyra-gallery')).toBeVisible();
  await expect(lyraProject.locator('.work-store-link').first()).toBeVisible();

  const firstPhone = lyraProject.locator('.thumbnails button').first();
  await firstPhone.click();
  const lightbox = page.locator('.lyra-gallery dialog');
  await expect(lightbox).toBeVisible();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(lightbox).not.toBeVisible();

  // 6. Navigate to Printable Resume (/resume/) and verify clean Bidi & return
  await page.locator('.hero-cta-btn', { hasText: 'رزومه قابل چاپ' }).click();
  await expect(page).toHaveURL(/\/resume\/$/);
  await expect(page.locator('.cv-document')).toBeVisible();
  await page.locator('.avatar-img').evaluate(img => img.decode());
  await expect(page.locator('.avatar-img')).toHaveJSProperty('currentSrc', new URL('/Damoon-d.webp', page.url()).href);
  await expect(page.locator('.role-subtitle bdi')).toContainText('.NET & Backend Software Engineer');

  await page.locator('.btn-back').click();
  await expect(page).toHaveURL(/\/$/);
});

test('Mobile 375x812: Zero horizontal overflow & Lyra Gallery starts at Slide 1', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(page.locator('.hero-statement')).toBeVisible();

  // Expand Project 01 then switch to Project 03 (Lyra) to verify layout collapse doesn't skip Slide 1
  await page.locator('#project-legacy-queue-systems .work-row-main').click();
  await expect(page.locator('#project-legacy-queue-systems .work-dossier')).toBeVisible();

  const lyraProject = page.locator('#project-lyra-music-player');
  await lyraProject.locator('.work-row-main').click();
  await expect(lyraProject.locator('.lyra-gallery')).toBeVisible();
  await page.waitForTimeout(200);
  await expect(lyraProject.locator('.thumbnails img').first()).toHaveAttribute('src', /00_hero/);
  await lyraProject.locator('.thumbnails button').nth(1).click();
  await expect(lyraProject.locator('dialog img')).toHaveAttribute('src', /01_now_playing/);
  await page.keyboard.press('Escape');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});
