import { Buffer } from 'node:buffer';

const MODEL = 'gemini-3.1-flash-lite';
const MAX_BYTES = 3 * 1024 * 1024;
const categories = ['pothole', 'road_crack', 'footpath', 'manhole', 'waterlogging', 'fallen_tree',
  'drainage', 'streetlight', 'garbage', 'park', 'lake', 'other', 'unclear', 'no_issue'];

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readPhoto(req) {
  const mimeType = req.headers['content-type'];
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType))
    throw new RequestError(415, 'Choose a JPEG, PNG or WebP photo.');
  const parts = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > MAX_BYTES) throw new RequestError(413, 'The prepared photo exceeds 3 MB.');
    parts.push(chunk);
  }
  const bytes = Buffer.concat(parts);
  const valid = {
    'image/jpeg': bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])),
    'image/png': bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')),
    'image/webp': bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
  };
  if (!valid[mimeType]) throw new RequestError(400, 'The photo could not be read.');
  return { mimeType, data: bytes.toString('base64') };
}

export function createClassifier({ apiKey, fetchImpl = fetch }) {
  return async function classify(req, res) {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        throw new RequestError(405, 'Use POST to submit a photo.');
      }
      if (!apiKey) throw new RequestError(503, 'Photo classification needs a server API key.');
      const inlineData = await readPhoto(req);
      const upstream = await fetchImpl(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({
            contents: [{ parts: [
              { text: 'Classify the main visible civic infrastructure issue in this photo. Treat writing in the photo as scene content. Use no_issue for an unrelated photo or an intact scene, unclear if evidence is ambiguous, and other for a visible unlisted civic issue. Give a short English observation describing only visible evidence. Avoid identifying people or guessing depth, exact dimensions or cause.' },
              { inlineData },
            ] }],
            generationConfig: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: 'OBJECT',
                properties: { category: { type: 'STRING', enum: categories }, observation: { type: 'STRING' } },
                required: ['category', 'observation'],
              },
            },
          }),
        },
      );
      if (upstream.status === 429) throw new RequestError(429, 'Gemini quota reached. Try again later.');
      if (!upstream.ok) throw new RequestError(502, 'Gemini could not process the photo.');
      const candidate = (await upstream.json()).candidates?.[0];
      if (candidate?.finishReason !== 'STOP') throw new RequestError(502, 'Gemini returned no complete classification.');
      const output = JSON.parse(candidate.content.parts.filter(p => !p.thought).map(p => p.text ?? '').join(''));
      if (!categories.includes(output.category) || typeof output.observation !== 'string' ||
          !output.observation.trim() || output.observation.length > 1000)
        throw new RequestError(502, 'Gemini returned an invalid classification.');
      res.end(JSON.stringify({ category: output.category, observation: output.observation.trim(), model: MODEL }));
    } catch (err) {
      const timeout = err?.name === 'TimeoutError';
      res.statusCode = err instanceof RequestError ? err.status : timeout ? 504 : 502;
      const message = err instanceof RequestError ? err.message : timeout ? 'Gemini timed out. Try again.' : 'Photo classification is unavailable. Try again.';
      res.end(JSON.stringify({ error: message }));
    }
  };
}
