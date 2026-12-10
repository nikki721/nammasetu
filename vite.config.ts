import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createClassifier } from './server/classify.mjs';

export default defineConfig(({ mode }) => {
  const { GEMINI_API_KEY } = loadEnv(mode, '.', 'GEMINI_API_KEY');
  const classify = createClassifier({ apiKey: GEMINI_API_KEY });
  const api: Plugin = {
    name: 'nammasetu-photo-api',
    configureServer(server) { server.middlewares.use('/api/classify', classify); },
    configurePreviewServer(server) { server.middlewares.use('/api/classify', classify); },
  };
  return { plugins: [react(), api] };
});
