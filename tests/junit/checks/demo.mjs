import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const [scenario, widthArg] = process.argv.slice(2);
const base = process.env.TEST_BASE_URL;
const launch = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};
const chapters = ['Notice', 'Capture', 'Submit', 'Analyse', 'Coordinate', 'Accept', 'Repair', 'Resolve', 'Imagine'];
const durations = [12, 11, 12, 16, 12, 11, 15, 11, 13];
(async () => {
  const browser = await chromium.launch(launch);
  try {
    if (scenario === 'playback') {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      const errors = [];
      const broken = [];
      page.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e.message);
      });
      page.on('response', (r) => {
        if (r.url().includes('/demo/') && r.status() >= 400) broken.push(r.url());
      });
      await page.addInitScript(() => {
        const speech = window.speechSynthesis;
        window.SpeechSynthesisUtterance = class {
          constructor(value) {
            this.text = value;
          }
        };
        speech.getVoices = () => [
          { lang: 'en-IN', name: 'English test' },
          { lang: 'kn-IN', name: 'Kannada test' },
        ];
        window.speechEvents = [];
        speech.speak = (utterance) => window.speechEvents.push(['speak', utterance.lang, utterance.text]);
        speech.cancel = () => window.speechEvents.push(['cancel']);
        speech.resume = () => window.speechEvents.push(['resume']);
        speech.pause = () => window.speechEvents.push(['pause']);
        Object.defineProperty(speech, 'speaking', { get: () => true });
      });
      await page.clock.install();
      await page.goto(base);
      await page.getByRole('link', { name: 'Watch Demo' }).click();
      await page.waitForURL(base + '/demo');
      await page.locator('[data-scene=problem]').waitFor();
      const scene = () => page.locator('.demo-stage').getAttribute('data-scene');
      const nav = page.getByRole('navigation', { name: 'Scene timeline' });
      const chapter = (name) => nav.getByRole('button', { name: new RegExp(name + '$') }).click();
      const playback = page.getByRole('group', { name: 'Playback controls' });
      const progress = () => page.getByRole('progressbar', { name: 'Scene progress' }).getAttribute('aria-valuenow');
      const button = (name) => page.getByRole('button', { name, exact: true });
      await button('Next scene').click();
      await page.getByRole('heading', { name: 'It starts with one photograph.' }).waitFor();
      await button('Report an Issue').click();
      await button('Capture photo').click();
      await page.getByText('Photo preview', { exact: true }).waitFor();
      const prior = await progress();
      await page.locator('button[lang=kn]').click();
      assert.equal(await scene(), 'capture');
      assert.equal(await page.getByRole('progressbar', { name: 'ದೃಶ್ಯದ ಪ್ರಗತಿ' }).getAttribute('aria-valuenow'), prior);
      await page.getByText('ಫೋಟೋ ಮುನ್ನೋಟ', { exact: true }).waitFor();
      assert.equal(await page.locator('.demo-caption').getAttribute('lang'), 'kn');
      await page.locator('button[lang=en]').click();
      await button('Captions').click();
      assert.equal(await page.locator('.demo-caption').count(), 0);
      await button('Captions').click();
      await page.locator('.demo-caption').waitFor();
      await chapter('Submit');
      await button('Submit report').click();
      await page.getByText('Submitting report…').waitFor();
      await chapter('Analyse');
      await button('Show analysis result').click();
      await page.getByText('88/100', { exact: true }).waitFor();
      assert.equal(await page.locator('.demo-agents li[data-status=done]').count(), 6);
      await chapter('Coordinate');
      await button('Approve recommendation').click();
      await button('Assign worker').click();
      await page.getByText('Assigned to Manjunath K', { exact: true }).waitFor();
      await chapter('Accept');
      await button('Accept assignment').click();
      await page.getByText('In progress', { exact: true }).waitFor();
      await chapter('Repair');
      await button('Upload completion photo').click();
      await page.getByText('Awaiting Verification', { exact: true }).waitFor();
      await button('Approve completion').click();
      await page.getByText('Resolved', { exact: true }).waitFor();
      await chapter('Resolve');
      assert.equal(await page.locator('.demo-comparison img').count(), 2);
      await button('Previous scene').click();
      assert.equal(await scene(), 'repair');
      await chapter('Imagine');
      await page.getByRole('link', { name: 'Explore NammaSetu' }).waitFor();
      assert(await button('Next scene').isDisabled());
      await button('Restart').click();
      assert.equal(await scene(), 'problem');
      assert.equal(await progress(), '0');
      await button('Narration').click();
      assert.equal(await page.evaluate(() => window.speechEvents.filter((e) => e[0] === 'speak').length), 0);
      await playback.getByRole('button', { name: 'Play', exact: true }).click();
      await page.clock.runFor(1600);
      assert(Number(await progress()) > 0);
      assert(await page.evaluate(() => window.speechEvents.some((e) => e[0] === 'speak' && e[1] === 'en-IN')));
      await playback.getByRole('button', { name: 'Pause', exact: true }).click();
      const paused = await progress();
      await page.clock.fastForward(3000);
      assert.equal(await progress(), paused);
      assert(await page.evaluate(() => window.speechEvents.some((e) => e[0] === 'pause')));
      await page.locator('button[lang=kn]').click();
      await page.getByRole('group', { name: 'ಪ್ಲೇಬ್ಯಾಕ್ ನಿಯಂತ್ರಣಗಳು' }).getByRole('button', { name: 'ಪ್ಲೇ ಮಾಡಿ', exact: true }).click();
      await page.clock.runFor(160);
      assert(await page.evaluate(() => window.speechEvents.some((e) => e[0] === 'speak' && e[1] === 'kn-IN')));
      await page.locator('button[lang=en]').click();
      await button('Narration').click();
      await button('Restart').click();
      for (let i = 0; i < durations.length; i++) {
        assert((await nav.locator('button[aria-current=step]').innerText()).includes(chapters[i]));
        await page.clock.fastForward(durations[i] * 1000 + 160);
      }
      assert.equal(await progress(), '100');
      assert.equal(await scene(), 'vision');
      assert.equal(await page.evaluate(() => localStorage.getItem('nammasetu:sessionUserId')), null);
      await page.getByRole('link', { name: 'Explore NammaSetu' }).click();
      await page.waitForURL(base + '/get-started');
      assert.deepEqual(errors, []);
      assert.deepEqual(broken, []);
      console.log(
        'All nine scenes, autoplay through completion, manual chapter and phase controls, pause, restart, previous/next, captions, both narration paths (mocked voices), preserved scene progress on language switch, and application navigation passed.',
      );
    } else if (scenario === 'layout') {
      for (const width of [Number(widthArg)]) {
        const mobile = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' });
        await mobile.addInitScript(() => {
          window.speechSynthesis.getVoices = () => [];
        });
        await mobile.goto(base + '/demo');
        await mobile.locator('[data-scene=problem]').waitFor();
        await mobile.getByRole('button', { name: 'Narration', exact: true }).click();
        await mobile.getByText('No matching voice on this device. Captions are available.').waitFor();
        for (const language of ['en', 'kn']) {
          await mobile.locator(`button[lang=${language}]`).click();
          for (let i = 0; i < 9; i++) {
            await mobile.locator('.demo-timeline button').nth(i).click();
            await mobile.evaluate(() => document.fonts.ready);
            assert.equal(
              await mobile.evaluate(() => document.documentElement.scrollWidth > innerWidth),
              false,
              `overflow at ${width}/${language}/${i}`,
            );
            const current = mobile.locator('.demo-media img, .demo-montage img');
            for (const img of await current.all()) {
              await img.scrollIntoViewIfNeeded();
              await img.evaluate((el) => el.decode());
            }
          }
        }
        await mobile.close();
      }
      console.log(`18 bilingual scene and media checks at viewport ${widthArg}. Missing-voice caption fallback passed.`);
    } else {
      throw new Error('Unknown demo scenario: ' + scenario);
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
