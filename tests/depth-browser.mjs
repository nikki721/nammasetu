// Run with node tests/depth-browser.mjs after npm run build.
import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';

const server = await preview({ preview: { host: '127.0.0.1', port: 5192 } });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-webgl'] });
const errors = [];
try {
  for (const mode of ['desktop', 'touch', 'reduced']) {
    const desktop = mode === 'desktop';
    const page = await browser.newPage({
      viewport: mode === 'touch' ? { width: 390, height: 844 } : { width: 1440, height: 950 },
      hasTouch: mode === 'touch', isMobile: mode === 'touch',
      reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
    });
    page.setDefaultTimeout(6000);
    page.on('pageerror', error => errors.push(error.message));
    const chunks = [];
    page.on('request', request => { if (request.url().includes('/pointerDepth-')) chunks.push(request.url()); });
    const css = (selector, prop) => page.locator(selector).first().evaluate((el, key) => getComputedStyle(el)[key], prop);
    async function go(path) {
      await page.goto(base + path);
      await page.locator('#root > *').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    }
    async function point(selector) {
      const box = await page.locator(selector).first().boundingBox();
      await page.mouse.move(box.x + box.width * .77, box.y + box.height * .31);
      if (desktop) await page.waitForFunction(s => document.querySelector(s).style.getPropertyValue('--depth-x'), selector);
      await page.waitForTimeout(350);
    }
    await go('');
    assert.equal(chunks.length, 0);
    await point('.hero-depth');
    assert.equal(chunks.length, desktop ? 1 : 0);
    for (const selector of ['.hero-report', '.hero-depth > img']) {
      assert.equal(await css(selector,'transform') !== 'none', desktop);
    }
    await page.mouse.move(1,1);
    await page.waitForTimeout(320);
    assert.equal(await css('.hero-report','transform'),'none');
    await go('get-started');
    await point('.role-depth');
    assert.equal(await css('.role-depth','transform') !== 'none', desktop);
    await page.locator('.role-depth button').first().focus();
    await page.waitForTimeout(320);
    assert.equal(await css('.role-depth','transform'),'none');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/citizen');
    await go('citizen/my-reports/i-101');
    await page.locator('.progress-marker').first().waitFor();
    assert.equal(await css('.progress-marker','animationName'),mode === 'reduced' ? 'none' : 'mark-step');
    assert.equal(await css('.progress-connector','animationName'),mode === 'reduced' ? 'none' : 'connect-step');
    await go('demo');
    await page.locator('.demo-media img').evaluate(el => el.decode());
    await page.waitForTimeout(500);
    await page.getByRole('button',{ name:'Next scene',exact:true }).click();
    await page.locator('.demo-panel').waitFor();
    assert.equal(await css('.demo-panel','animationName'),desktop ? 'demo-panel-arrive' : mode === 'touch' ? 'demo-reveal' : 'none');
    assert.equal(await css('.demo-caption','transform'),'none');
    if (mode === 'reduced') assert.equal(await css('.demo-media img','transform'),'none');
    else {
      await page.locator('.demo-photo-ready').waitFor();
      assert.equal(await css('.demo-photo-ready','animationName'),'demo-dissolve');
    }
    await page.waitForTimeout(520);
    assert.equal(await css('.demo-media','backgroundImage'),'none');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),true);
    console.log(mode,'passed');
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
