import { createServer } from 'node:http';
import { createClassifier, createCompletionVerifier } from './classify.mjs';

const classify = createClassifier({ apiKey: process.env.GEMINI_API_KEY });
const verify = createCompletionVerifier({ apiKey: process.env.GEMINI_API_KEY });
createServer((req, res) => {
  if (req.url === '/api/classify') return classify(req, res);
  if (req.url === '/api/verify-completion') return verify(req, res);
  res.writeHead(404).end();
}).listen(Number(process.env.PORT || 3001), process.env.HOST || '127.0.0.1');
