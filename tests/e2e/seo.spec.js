import { test, expect } from '@playwright/test';

test('SEO & Deep-Linking: Direct project route expands dossier and updates metadata', async ({ page }) => {
  // 1. Homepage SEO
  await page.goto('/');
  await expect(page).toHaveTitle(/علیرضا لطفی.*Software Engineer/);
  const metaDesc = page.locator('meta[name="description"]');
  await expect(metaDesc).toHaveAttribute('content', /ASP\.NET Core/);

  // 2. Direct deep-link to /projects/biodaru-qms/ automatically expands Project 02!
  await page.goto('/projects/biodaru-qms/');
  await expect(page).toHaveTitle(/سامانه نوبت‌دهی و احراز هویت مراکز اهدای پلاسما/);

  const biodaruRow = page.locator('#project-biodaru-qms');
  await expect(biodaruRow).toHaveClass(/is-expanded/);
  await expect(biodaruRow.locator('.work-dossier')).toBeVisible();

  const canonical = page.locator('link[rel="canonical"]');
  await expect(canonical).toHaveAttribute(
    'href',
    'https://alirezalotfimoghaddam.ir/projects/biodaru-qms/'
  );

  // 3. Printable Resume SEO
  await page.goto('/resume/');
  await expect(page).toHaveTitle(/رزومه علیرضا لطفی مقدم/);
});
