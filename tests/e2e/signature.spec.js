import { test, expect } from '@playwright/test';

const embed = '<iframe title="Damoon" src="https://alirz.ir/signature/" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerpolicy="origin" width="310" height="148"></iframe>';
test.beforeEach(async ({page, context}) => {
  await context.route('https://alirz.ir/**', route => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({ path: 'dist' + path + (path.endsWith('/') ? 'index.html' : '') });
  });
  await page.route('https://nilebabyco.com/', r => r.fulfill({contentType:'text/html',
    body: '<footer>' + embed + '</footer><aside><script defer src="https://alirz.ir/signature.js" data-theme="paper" data-muted="true"></script></aside>'}));
});

test('Approved project supports both tags, pen audio, themes and verification', async ({page}) => {
  await page.emulateMedia({ colorScheme:'light', reducedMotion:'no-preference' });
  await page.addInitScript(() => {
    window.penSounds = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.penSounds++;
      return start.apply(this, args);
    };
  });
  await page.goto('https://nilebabyco.com/');
  const frame = page.frameLocator('footer iframe');
  const sig = frame.locator('.damoon-sig-wrapper');
  const button = sig.getByRole('button');
  await expect(sig).toHaveClass(/is-light/);
  await expect(sig).toHaveClass(/is-shimmering/);
  expect(await sig.evaluate(() => window.penSounds)).toBe(0);
  await button.hover();
  await expect(sig).toHaveClass(/is-animating/);
  await button.click();
  await expect(button).toContainText('Re-signed');
  expect(await sig.evaluate(() => window.penSounds)).toBeGreaterThan(0);
  expect(await sig.evaluate(() => window.origin)).toBe('null');
  await expect(frame.locator('section')).toContainText('Verified project');
  expect(await frame.locator('section').evaluate(el => el.getBoundingClientRect().bottom <= innerHeight)).toBe(true);
  const popup = page.waitForEvent('popup');
  await frame.getByRole('link').click();
  const registry = await popup;
  await expect(registry).toHaveURL('https://alirz.ir/verify/nilebabyco.com/');
  await expect(registry.locator('h1')).toHaveText('Nile Baby');
  await registry.close();
  await page.emulateMedia({colorScheme:'dark'});
  await expect(sig).toHaveClass(/is-dark/);
  const paper = page.frameLocator('aside iframe');
  await expect(paper.locator('.damoon-sig-wrapper')).toHaveClass(/is-paper/);
  await paper.locator('button').first().click();
  expect(await paper.locator('main').evaluate(() => window.penSounds)).toBe(0);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('Unlisted origin cannot claim a registered domain', async ({page}) => {
  await page.route('https://nilebabyco.com.example.org/', r => r.fulfill({contentType:'text/html',
    body: embed.replace('/signature/', '/signature/?origin=https://nilebabyco.com')}));
  await page.goto('https://nilebabyco.com.example.org/');
  await expect(page.frameLocator('iframe').locator('main')).toHaveText('Signature unavailable');
});

test('Portfolio preview does not claim verification', async ({page}) => {
  await page.goto('/signature-demo.html');
  const frame = page.frameLocator('iframe').first();
  await frame.locator('button').first().click();
  await expect(frame.locator('section')).toContainText('Signature preview');
});

test('Public registry links to both languages and fits small screens', async ({page}) => {
  await page.setViewportSize({width:320,height:760});
  await page.goto('/verify/');
  await page.getByRole('link', {name:/Nile Baby/}).click();
  await expect(page.locator('article strong')).toHaveText('nilebabyco.com');
  await page.locator('.lang').click();
  await expect(page).toHaveURL(/en\/verify\/nilebabyco.com\/$/);
  await page.locator('.back').click();
  await expect(page.locator('h1')).toHaveText('Public projects');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
