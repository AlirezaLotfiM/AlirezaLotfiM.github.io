import { test, expect } from '@playwright/test';

test('Both home pages identify the author and link to each other without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  const site = 'https://alirz.ir';
  for (const [path, lang, name] of [['/', 'fa', 'علیرضا لطفی مقدم'], ['/en/', 'en', 'Alireza Lotfi Moghaddam']]) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('.masthead-name')).toContainText(name);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', site + path);
    await expect(page.locator('link[hreflang=en]')).toHaveAttribute('href', site + '/en/');
    await expect(page.locator('link[hreflang=fa]')).toHaveAttribute('href', site + '/');
    const schema = JSON.parse(await page.locator('#route-structured-data').textContent());
    expect(schema.mainEntity['@id']).toBe(site + '/#person');
    expect(schema.inLanguage).toBe(lang);
    if (lang === 'fa') await expect(page.locator('a.work-toggle-btn[href^="/projects/"]')).toHaveCount(5);
  }
  await page.close();
});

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
    'https://alirz.ir/projects/biodaru-qms/'
  );

  // 3. Printable Resume SEO
  await page.goto('/resume/');
  await expect(page).toHaveTitle(/رزومه علیرضا لطفی مقدم/);
});
