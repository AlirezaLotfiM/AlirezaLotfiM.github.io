import { test, expect } from '@playwright/test';

test('Editorial Portfolio: Themes, Audio Mute, Projects, Nava Gallery & Resume', async ({ page }) => {
  await page.goto('/');

  // 1. Masthead avatar, name & Hero CTAs
  await expect(page.locator('.masthead-name')).toContainText('علیرضا لطفی مقدم');
  await expect(page.locator('.masthead-avatar')).toBeVisible();
  await expect(page.locator('.hero-statement')).toContainText('.NET');

  // 2. Audio mute toggle persists state
  const muteBtn = page.locator('.mute-toggle');
  await expect(muteBtn).toHaveAttribute('aria-pressed', 'false');
  await muteBtn.click();
  await expect(muteBtn).toHaveAttribute('aria-pressed', 'true');

  // 3. 3-way Theme toggle cycles cleanly
  const themeBtn = page.locator('.theme-toggle');
  const initialTheme = await page.locator('html').getAttribute('data-theme');
  await themeBtn.click();
  const secondTheme = await page.locator('html').getAttribute('data-theme');
  expect(secondTheme).not.toBe(initialTheme);

  // 4. Expand Project 01 and verify realistic on-premise branch copy & RTL pipeline
  const firstProject = page.locator('#project-legacy-queue-systems');
  await firstProject.locator('.work-row-main').click();
  await expect(firstProject.locator('.work-dossier')).toBeVisible();
  await expect(firstProject).toContainText('On-Premise');
  await expect(firstProject.locator('.pipeline-track')).toHaveAttribute('dir', 'rtl');

  // 5. Expand Nava Project (03), open Lightbox via keyboard/click, and close with Escape
  const navaProject = page.locator('#project-nava-music-player');
  await navaProject.locator('.work-row-main').click();
  await expect(navaProject.locator('.scroll-driven-gallery-wrapper')).toBeVisible();
  await expect(navaProject.locator('.work-store-link').first()).toBeVisible();

  const firstPhone = navaProject.locator('.phone-mockup-card').first();
  await firstPhone.click();
  const lightbox = page.locator('.lightbox-backdrop');
  await expect(lightbox).toBeVisible();
  await expect(lightbox).toHaveAttribute('role', 'dialog');
  await page.keyboard.press('Escape');
  await expect(lightbox).not.toBeVisible();

  // 6. Navigate to Printable Resume (/resume/) and verify clean Bidi & return
  await page.locator('.hero-cta-btn', { hasText: 'رزومه قابل چاپ' }).click();
  await expect(page).toHaveURL(/\/resume\/$/);
  await expect(page.locator('.cv-document')).toBeVisible();
  await expect(page.locator('.role-subtitle bdi')).toContainText('.NET & Backend Software Engineer');

  await page.locator('.btn-back').click();
  await expect(page).toHaveURL(/\/$/);
});

test('Mobile 375x812: Zero horizontal overflow & Nava Gallery starts at Slide 1', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(page.locator('.hero-statement')).toBeVisible();

  // Expand Project 01 then switch to Project 03 (Nava) to verify layout collapse doesn't skip Slide 1
  await page.locator('#project-legacy-queue-systems .work-row-main').click();
  await expect(page.locator('#project-legacy-queue-systems .work-dossier')).toBeVisible();

  const navaProject = page.locator('#project-nava-music-player');
  await navaProject.locator('.work-row-main').click();
  await expect(navaProject.locator('.scroll-driven-gallery-wrapper')).toBeVisible();
  await page.waitForTimeout(200);
  await expect(navaProject.locator('.scroll-counter-pill')).toContainText('نمای ۱ از ۵');

  // Switch to Slide 2 via pill tap
  await navaProject.locator('.slide-pill-btn').nth(1).click();
  await expect(navaProject.locator('.scroll-counter-pill')).toContainText('نمای ۲ از ۵');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});
