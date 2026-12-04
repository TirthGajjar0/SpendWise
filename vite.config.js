import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handler as insightsHandler } from './netlify/functions/insights.js';

function localInsightsPlugin() {
  return {
    name: 'local-insights-dev-endpoint',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
      }
      if (env.GEMINI_MODEL && !process.env.GEMINI_MODEL) {
        process.env.GEMINI_MODEL = env.GEMINI_MODEL;
      }

      server.middlewares.use('/.netlify/functions/insights', async (req, res) => {
        const chunks = [];
        req.on('data', (chunk) => chunks.push(chunk));
        req.on('end', async () => {
          try {
            const body = Buffer.concat(chunks).toString('utf8');
            const result = await insightsHandler({
              httpMethod: req.method || 'GET',
              body,
              isBase64Encoded: false,
            });
            res.statusCode = result.statusCode || 200;
            for (const [key, value] of Object.entries(result.headers || {})) {
              res.setHeader(key, value);
            }
            res.end(result.body || '');
          } catch {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Local dev function error.' }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localInsightsPlugin()],
});
