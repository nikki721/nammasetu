// Run with node --env-file-if-exists=.env.local tests/shared-browser.mjs --live for real Gemini requests.
import { chromium } from 'playwright';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
process.env.NAMMASETU_DB = ':memory:';
const server = await createServer({server:{host:'127.0.0.1',port:5189}});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream']});
const pages = [];
const button = (page,name) => page.getByText(name,{exact:true}).first();
const click = (page,name) => button(page,name).click();
const live = process.argv.includes('--live');
try {
  const citizen = await browser.newPage({permissions:['camera','clipboard-read','clipboard-write','geolocation'],geolocation:{latitude:12.9784,longitude:77.6408,accuracy:10}});
  const admin = await browser.newPage();
  const worker = await browser.newPage({viewport:{width:390,height:844}});
  pages.push(citizen,admin,worker);
  for (const p of pages) {
    p.setDefaultTimeout(12000);
    p.on('pageerror',e=>console.error(e.message));
    if (!live) {
      await p.route('**/api/classify',r=>r.fulfill({json:{category:'pothole',observation:'Fixture',model:'test'}}));
      await p.route('**/api/verify-completion',r=>r.fulfill({json:{verdict:'completed',observation:'Fixture',model:'test'}}));
    }
  }
  await citizen.goto(url+'get-started');
  await click(citizen,'Start a new shared demo');
  await click(citizen,'Copy shared demo link');
  const invite = await citizen.evaluate(()=>navigator.clipboard.readText());
  assert.ok(invite.startsWith(url+'get-started#room='));
  await Promise.all([admin.goto(invite),worker.goto(invite)]);
  await Promise.all(pages.map((p,i)=>click(p,'Continue as '+['Citizen','Admin','Worker'][i])));
  await citizen.waitForURL('**/citizen');
  await citizen.goto(url+'citizen/report');
  const next = () => click(citizen,'Next');
  await click(citizen,'Pothole');
  await next();
  await click(citizen,'Take a photo');
  await click(citizen,'Capture photo');
  await button(citizen,'Photo added').waitFor();
  assert.equal(await citizen.locator('video').count(),0);
  console.log('Virtual camera capture passed');
  // Replace the virtual frame with the approved project image before submitting.
  await citizen.locator('input[capture=environment]').setInputFiles('public/demo/pothole.webp');
  await citizen.getByText(/pothole.webp/).first().waitFor();
  await next();
  await click(citizen,'Use my current location');
  await citizen.getByText(/12.97840/).first().waitFor();
  await citizen.locator('input').first().fill('Indiranagar');
  await citizen.locator('input').last().fill('Metro entrance');
  await next();
  await citizen.locator('textarea').fill('Large pothole causing difficulty for vehicles.');
  await next();
  await click(citizen,'Submit report');
  await click(citizen,'Analyze photo');
  await button(citizen,'Analysis result').waitFor({timeout:50000});
  console.log('Report, GPS and classification passed',live?'live':'fixture');
  const title = 'Pothole near Metro entrance';
  await click(admin,title);
  const panel = admin.locator('details[open]');
  await panel.getByText('Approve recommendation').waitFor();
  await panel.locator('img').first().waitFor();
  await click(panel,'Approve recommendation');
  await panel.locator('form select').selectOption({index:1});
  await panel.locator('textarea').fill('Fill and compact the pothole.');
  await click(panel,'Assign worker');
  await button(worker,title).waitFor();
  await worker.getByText(/\/100 · NS-P/).first().waitFor();
  await button(worker,'Fill and compact the pothole.').waitFor();
  console.log('Cross-profile assignment, priority and instructions passed');
  await click(worker,'Start work');
  await worker.locator('input[type=file]').first().setInputFiles('public/demo/completed.webp');
  await click(worker,'Submit for AI verification');
  await button(panel,'Approve completion').waitFor({timeout:55000});
  await panel.locator('img').nth(1).waitFor();
  await click(citizen,'Open my report');
  await citizen.getByText('Awaiting verification',{exact:true}).first().waitFor();
  assert.equal(await citizen.getByText('Issue resolved',{exact:true}).count(),0);
  await click(panel,'Approve completion');
  await panel.getByText('Resolved',{exact:true}).first().waitFor();
  await citizen.goto(url+'citizen/notifications');
  await button(citizen,'Issue resolved').first().waitFor();
  await citizen.waitForFunction(()=>document.body.innerText.includes('Your pothole report has been resolved'));
  await click(citizen,'Your pothole report has been resolved. Thank you for helping.');
  await citizen.locator('img').nth(1).waitFor();
  assert.ok(await citizen.locator('img').evaluateAll(images=>images.every(i=>i.naturalWidth>0)));
  console.log('Review, notification and both photographs passed');
} catch (e) {
  console.error(e); for (const p of pages) console.error((await p.locator('body').innerText()).slice(0,1300));
  throw e;
} finally {
  await browser.close();
  await server.close();
}
