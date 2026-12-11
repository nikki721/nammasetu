// Run from the repo root with Node 24: node --env-file-if-exists=.env.local scripts/check-live-photo.mjs
import { readFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { createClassifier } from '../server/classify.mjs';

const photo = readFileSync(new URL('../public/demo/pothole.webp', import.meta.url));
const request = Object.assign(Readable.from([photo]), {
  method: 'POST', headers: { 'content-type': 'image/webp' },
});
const response = {
  statusCode: 200,
  setHeader() {},
  end(body) {
    console.log(this.statusCode, body);
    if (this.statusCode !== 200) process.exitCode = 1;
  },
};
// Use the same handler and native fetch as the app, with no fixture response.
await createClassifier({ apiKey: process.env.GEMINI_API_KEY })(request, response);
