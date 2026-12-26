import { test, expect } from '@playwright/test';

test('Right rail scrolls to the correct section even after expanding a project', async ({page}) => {
  await page.setViewportSize({width: 1366, height: 900});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const items = page.locator('.toc-node-btn');
  await expect(items).toHaveCount(9);
  await page.locator('.work-toggle-btn').first().click();
  await expect(page.locator('.work-dossier')).toBeVisible();
  await page.waitForFunction(() => window.scrollY > 0);
  await page.evaluate(() => document.fonts.ready);
  for (const i of [8, 2, 5, 6, 3, 7, 4, 1, 0]) {
    const button = items.nth(i);
    const id = await button.getAttribute('aria-controls');
    await button.click();
    await expect(button).toHaveAttribute('aria-current','true');
    await expect(page.locator('#'+id)).toBeInViewport();
  }
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
  await page.setViewportSize({width:1200,height:750});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await items.last().click();
  await expect(items.last()).toHaveAttribute('aria-current','true');
  await page.locator('.toc-top-btn').click();
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
});

test('Right rail works before JavaScript is available', async ({browser, baseURL})=>{
  const page=await browser.newPage({baseURL,javaScriptEnabled:false,viewport:{width:1366,height:768},reducedMotion:'reduce'});
  await page.goto('/');
  for(const id of ['sec-skills','sec-connect','sec-works','sec-hero']){
    await page.locator('.toc-node-btn[href="#'+id+'"]').click();
    await expect(page.locator('#'+id)).toBeInViewport();
  }
  await page.close();
});

test('Social previews are unique and resolve to real images',async ({page,request})=>{
  await page.goto('/');
  const urls = await page.locator('.work-toggle-btn').evaluateAll(els=>els.map(e=>e.pathname));
  const images = new Set();
  for(const path of urls){
    const html = await (await request.get(path)).text();
    const image = html.match(/property="og:image" content="([^"]+)"/)[1];
    expect(html).toContain('name="twitter:image" content="'+image+'"');
    const src = new URL(image).pathname;
    expect((await request.get(src)).headers()['content-type']).toContain('image/jpeg');
    images.add(image);
    await page.goto(path);
    await expect(page.locator('.work-dossier')).toBeVisible();
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',image);
  }
  expect(images.size).toBe(5);
  await page.goto('/404.html');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex');
  await page.locator('a[href="/"]').click();
  await expect(page.locator('.editorial-hero')).toBeVisible();
});

// Playwright routes cannot intercept requests taken over by a service worker.
// Keep the mocked production hostname local across both consent reloads.
test.describe('Isolated analytics', () => {
test.use({serviceWorkers:'block'});
test('Analytics requests require explicit consent and stop after revocation', async ({page,baseURL})=>{
  let hits=0;
  await page.route('https://static.cloudflareinsights.com/**',r=>{hits++;return r.fulfill({contentType:'text/javascript',body:'',headers:{'Access-Control-Allow-Origin':'*'}})});
  await page.route('https://alirz.ir/**',async r=>{
    const url=new URL(r.request().url());
    const response=await page.request.get(new URL(url.pathname+url.search,baseURL).href);
    return r.fulfill({response});
  });
  await page.goto('https://alirz.ir/');
  const buttons=page.locator('.analytics button');
  await buttons.last().click();
  await page.reload();
  await expect(buttons).toContainText(['خاموش']);
  expect(hits).toBe(0);
  await buttons.first().click();
  await buttons.first().click();
  await expect.poll(()=>hits).toBe(1);
  await buttons.first().click();
  await buttons.last().click();
  await expect(buttons).toContainText(['خاموش']);
  await expect(page.locator('#portfolio-beacon')).toHaveCount(0);
  await page.unrouteAll({ behavior: "wait" });
  expect(hits).toBe(1);
});

});
