import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.TEST_BASE_URL;
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(base + '/admin');
  await page.waitForURL(base + '/');
  await page.goto(base + '/get-started');
  await page.getByRole('button', { name: 'Continue as Citizen' }).click();
  await page.waitForURL(base + '/citizen');
  await page.goto(base + '/worker');
  await page.waitForURL(base + '/');
  await page.goto(base + '/citizen/community');
  const initiative = page
    .locator('main .rounded-card')
    .filter({ has: page.getByRole('heading', { name: 'Lake Clean-up Drive' }) });
  const join = initiative.getByRole('button', { name: 'Join', exact: true });
  const joined = initiative.getByRole('button', { name: 'You are joining', exact: true });
  await join.click();
  await joined.waitFor();
  await page.reload();
  await joined.click();
  await join.waitFor();
  await page.goto(base + '/get-started');
  await page.getByRole('button', { name: 'Continue as Worker' }).click();
  await page.waitForURL(base + '/worker');
  await page.getByRole('heading', { name: 'My tasks' }).waitFor();
  assert((await page.locator('main h2').count()) > 0, 'Seeded worker should have active tasks');
  assert.deepEqual(errors, []);
  console.log('Protected-route redirects, persistent community participation and worker dashboard passed.');
} finally {
  await browser.close();
}
