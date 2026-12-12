import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const [scenario, widthArg] = process.argv.slice(2);
const base = process.env.TEST_BASE_URL;
const launch = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};
const report = '/citizen/my-reports/i-101';
const citizenPaths = [
  '/citizen',
  '/citizen/explore',
  '/citizen/my-reports',
  '/citizen/my-reports?filter=pending',
  '/citizen/notifications',
  '/citizen/community',
  '/citizen/profile',
  '/citizen/report',
  report,
  report + '/analysis',
  '/citizen/reports',
  '/citizen/reports/i-101',
  '/citizen/reports/i-101/analysis',
  '/citizen/my-reports/missing',
];
(async () => {
  const browser = await chromium.launch(launch);
  try {
    let checked = 0;
    if (scenario === 'routes') {
      for (const width of [Number(widthArg)]) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        async function go(path) {
          assert.equal((await page.goto(base + path)).status(), 200);
          await page.locator('#root > *').first().waitFor();
          await page.evaluate(() => document.fonts.ready);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          assert(overflow <= 1, `${width} ${path} has ${overflow}px overflow`);
          if (path.startsWith('/citizen/reports')) assert(page.url().includes('/citizen/my-reports'));
          checked++;
        }
        for (const language of ['en', 'kn']) {
          await go('/');
          await page.locator(`button[lang="${language}"]`).first().click();
          await page.waitForFunction((lang) => document.documentElement.lang === lang, language);
          assert(await page.locator('img[src="/images/bengaluru-street.webp"]').evaluate((img) => img.complete && img.naturalWidth > 0));
          await go('/design-system');
          await go('/demo');
          await go('/not-a-route');
          await page.waitForURL(base + '/');
          await go('/get-started');
          await page.getByRole('button', { name: language === 'en' ? 'Continue as Citizen' : 'ನಾಗರಿಕರಾಗಿ ಮುಂದುವರಿಸಿ' }).click();
          await page.waitForURL(base + '/citizen');
          for (const path of citizenPaths) await go(path);
          await go('/get-started');
          await page.getByRole('button', { name: language === 'en' ? 'Continue as Worker' : 'ಕೆಲಸಗಾರರಾಗಿ ಮುಂದುವರಿಸಿ' }).click();
          await page.waitForURL(base + '/worker');
          await page.locator('main h1').waitFor();
          await go('/worker');
          await go('/worker/completed');
          await go('/get-started');
          await page.getByRole('button', { name: language === 'en' ? 'Continue as Admin' : 'ನಿರ್ವಾಹಕರಾಗಿ ಮುಂದುವರಿಸಿ' }).click();
          await page.waitForURL(base + '/admin');
          await go('/admin');
        }
        assert.deepEqual(errors, [], `browser errors at ${width}`);
        await page.close();
      }
      console.log(`Passed ${checked} render and overflow checks at viewport ${widthArg} in both languages.`);
    } else if (scenario === 'workflow') {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      page.setDefaultTimeout(7000);
      await page.context().grantPermissions(['geolocation']);
      await page.context().setGeolocation({ latitude: 12.82781, longitude: 77.67864, accuracy: 12 });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(base + '/get-started');
      await page.getByRole('button', { name: 'Continue as Citizen' }).click();
      await page.getByRole('link', { name: 'Report an Issue', exact: true }).click();
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      await page.getByRole('alert').getByText('Please choose what kind of problem this is.').waitFor();
      await page.locator('button[lang="kn"]').click();
      await page.getByRole('alert').getByText('ಸಮಸ್ಯೆಯ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.').waitFor();
      await page.locator('button[lang="en"]').click();
      await page.getByText('Pothole', { exact: true }).click();
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      await page.locator('input[type=file]').last().setInputFiles('public/images/bengaluru-street.webp');
      await page.getByText('Your photo has been added.').waitFor();
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      await page.getByRole('button', { name: 'Use my current location' }).click();
      await page.getByRole('status').getByText(/12\.82781, 77\.67864/).waitFor();
      assert.equal(await page.getByLabel('Locality (optional)').inputValue(), '');
      await page.getByLabel('Landmark').fill('Test corner');
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      await page.getByLabel('Description (optional)').fill('Pothole near a bus stop.');
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      await page.getByRole('button', { name: 'Submit report', exact: true }).click();
      await page.waitForURL(/\/analysis$/);
      const reportPath = new URL(page.url()).pathname.replace(/\/analysis$/, '');
      let calls = 0;
      await page.route('**/api/classify', async (route) => {
        calls++;
        assert.equal(route.request().method(), 'POST');
        assert.equal(route.request().headers()['content-type'], 'image/jpeg');
        assert(route.request().postDataBuffer().length > 100);
        if (calls === 1) return route.fulfill({ status: 429, json: { error: 'Gemini quota reached. Try again later.' } });
        await route.fulfill({ json: { category: 'garbage', observation: 'Waste on the kerb.', model: 'fixture-model' } });
      });
      await page.getByRole('button', { name: 'Analyze photo' }).click();
      await page.getByRole('alert').getByText('Gemini quota reached. Try again later.').waitFor();
      await page.getByRole('button', { name: 'Try again' }).click();
      await page.getByRole('heading', { name: 'Analysis result' }).waitFor();
      await page.getByText('Waste on the kerb.', { exact: true }).first().waitFor();
      await page.reload();
      await page.getByText(/fixture-model/).waitFor();
      assert.equal(calls, 2);
      await page.getByRole('link', { name: 'Open my report' }).click();
      await page.getByRole('heading', { name: 'Pothole near Test corner' }).waitFor();
      await page.getByRole('heading', { name: 'Progress' }).waitFor();
      await page.reload();
      const storedPhoto = page.locator('main img').first();
      await storedPhoto.waitFor();
      await storedPhoto.evaluate((img) => img.decode());
      await page.goto(base + '/citizen/notifications');
      await page.getByText('We received your pothole report near Test corner.', { exact: false }).waitFor();
      await page.getByRole('button', { name: 'Mark all as read' }).click();
      await page.getByRole('button', { name: 'Mark all as read' }).waitFor({ state: 'hidden' });
      await page.getByRole('button', { name: 'Switch role' }).click();
      await page.getByRole('link', { name: 'Get Started', exact: true }).first().click();
      await page.getByRole('button', { name: 'Continue as Admin' }).click();
      await page.getByLabel('Search reports').fill('Test corner');
      assert.equal(await page.locator('#issue-register details').count(), 1);
      await page.locator('#issue-register summary').click();
      await page.getByText('AI suggests:', { exact: false }).waitFor();
      await page.getByLabel('Status', { exact: true }).selectOption('resolved');
      await page.getByText('No matching reports').waitFor();
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByRole('link', { name: 'Workers', exact: true }).click();
      assert(page.url().endsWith('#workers'));
      await page.getByLabel('Status', { exact: true }).selectOption('');
      await page.locator('#issue-register summary').click();
      const decision = page.locator('#issue-register details[open]');
      await decision.getByLabel('Department').selectOption('d-drainage');
      await decision.getByRole('button', { name: 'Approve department' }).click();
      await decision.getByRole('combobox', { name: /^Worker/ }).selectOption('w-2');
      await page.getByLabel('Work instructions (optional)').fill('Fill and compact the pothole.');
      await page.getByRole('button', { name: 'Assign worker' }).click();
      await page.locator('#assignments').getByText('Pothole near Test corner', { exact: true }).waitFor();

      await page.getByRole('button', { name: 'Switch role' }).click();
      await page.getByRole('link', { name: 'Get Started', exact: true }).first().click();
      await page.getByLabel('Worker identity').selectOption('u-worker-2');
      await page.getByRole('button', { name: 'Continue as Worker' }).click();
      const task = page.locator('main .rounded-card').filter({ has: page.getByRole('heading', { name: 'Pothole near Test corner' }) })
        .filter({ has: page.getByText('Fill and compact the pothole.', { exact: true }) }).last();
      await task.getByRole('link', { name: 'View device location on map' }).waitFor();
      assert.match(await task.getByRole('link', { name: 'View device location on map' }).getAttribute('href'), /mlat=12\.82781&mlon=77\.67864/);
      await task.getByRole('button', { name: 'Start work' }).click();
      let checks = 0;
      await page.route('**/api/verify-completion', async (route) => {
        const { category, original, completion } = route.request().postDataJSON();
        assert.equal(category, 'pothole');
        assert.match(original, /^data:image\/jpeg;base64,/);
        assert.match(completion, /^data:image\/jpeg;base64,/);
        assert.notEqual(original, completion);
        checks++;
        if (checks === 1) return route.fulfill({ status: 503, json: { error: 'Try again later.' } });
        if (checks === 2) {
          return route.fulfill({ json: { verdict: 'unclear', observation: 'The repair is outside the frame.', model: 'fixture-model' } });
        }
        await route.fulfill({ json: { verdict: 'completed', observation: 'The pothole has been filled.', model: 'fixture-model' } });
      });
      const finish = task.getByRole('button', { name: 'Submit for AI verification' });
      await finish.waitFor();
      assert(await finish.isDisabled());
      await task.getByLabel('Completion photo', { exact: false }).setInputFiles('public/demo/completed.webp');
      await task.getByRole('img', { name: 'Completion photo preview' }).waitFor();
      await finish.click();
      await task.getByRole('alert').getByText('AI verification is unavailable.', { exact: false }).waitFor();
      await finish.click();
      await task.getByRole('alert').getByText('The repair is outside the frame.').waitFor();
      await finish.click();
      await task.getByText('Awaiting verification', { exact: true }).waitFor();
      await page.goto(base + '/get-started');
      await page.getByRole('button', { name: 'Continue as Admin' }).click();
      await page.getByLabel('Search reports').fill('Test corner');
      await page.locator('#issue-register summary').click();
      await decision.getByRole('img', { name: 'Photo of the completed repair' }).evaluate(img => img.decode());
      await decision.getByRole('button', { name: 'Approve completion' }).click();
      await decision.getByText('Resolved', { exact: true }).first().waitFor();
      await page.goto(base + '/get-started');
      await page.getByLabel('Worker identity').selectOption('u-worker-2');
      await page.getByRole('button', { name: 'Continue as Worker' }).click();
      await page.getByRole('link', { name: 'Done', exact: true }).click();
      await page.getByRole('heading', { name: 'Pothole near Test corner' }).waitFor();
      await page.getByRole('img', { name: 'Photo of the completed repair' }).evaluate((img) => img.decode());

      await page.getByRole('button', { name: 'Switch role' }).click();
      await page.getByRole('link', { name: 'Get Started', exact: true }).first().click();
      await page.getByRole('button', { name: 'Continue as Citizen' }).click();
      await page.getByRole('link', { name: /Notifications, [1-9]/ }).click();
      await page.getByText('Issue resolved', { exact: true }).first().waitFor();
      await page.getByText('Your pothole report has been resolved. Thank you for helping.', { exact: true }).click();
      await page.waitForURL(base + reportPath);
      await page.getByRole('img', { name: 'Photo of the completed repair' }).evaluate((img) => img.decode());
      await page.getByText('The pothole has been filled.', { exact: true }).waitFor();
      assert.equal(checks, 3);
      assert.deepEqual(errors, []);
      console.log(
        'Passed report validation in both languages, photo upload, submission, analysis, timeline, notifications, GPS location, admin assignment, worker proof and citizen resolution confirmation.',
      );
    } else {
      throw new Error('Unknown core scenario: ' + scenario);
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
