import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  formatGeminiError,
  generateBugReport,
  generateExplanation,
  generateFlowchart,
} from './server/gemini.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function resolvePort(): number {
  const portFlagIndex = process.argv.findIndex((arg) => arg === '--port' || arg === '-p');
  if (portFlagIndex !== -1 && process.argv[portFlagIndex + 1]) {
    const parsed = Number(process.argv[portFlagIndex + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const eqPortArg = process.argv.find((arg) => arg.startsWith('--port='));
  if (eqPortArg) {
    const parsed = Number(eqPortArg.slice('--port='.length));
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  if (!IS_PRODUCTION) {
    return Number(process.env.DEFAULT_APP_PORT) || 3000;
  }
  if (process.env.NGINX_PORT && process.env.PORT === process.env.NGINX_PORT) {
    return Number(process.env.DEFAULT_APP_PORT) || 3000;
  }
  return Number(process.env.PORT) || 3000;
}

const PORT = resolvePort();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyze/flowchart', async (req, res) => {
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const language = typeof req.body?.language === 'string' ? req.body.language : 'Auto-detect';

    if (!code.trim()) {
      res.status(400).json({ error: 'Please provide source code to generate a flowchart.' });
      return;
    }

    try {
      const mermaid = await generateFlowchart(code, language);
      res.json({ mermaid });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/analyze/bugs', async (req, res) => {
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const language = typeof req.body?.language === 'string' ? req.body.language : 'Auto-detect';

    if (!code.trim()) {
      res.status(400).json({ error: 'Please provide source code to scan for bugs.' });
      return;
    }

    try {
      const bugs = await generateBugReport(code, language);
      res.json({ bugs });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/analyze/explain', async (req, res) => {
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const language = typeof req.body?.language === 'string' ? req.body.language : 'Auto-detect';
    const beginnerMode = Boolean(req.body?.beginnerMode);

    if (!code.trim()) {
      res.status(400).json({ error: 'Please provide source code to explain.' });
      return;
    }

    try {
      const explanations = await generateExplanation(code, language, beginnerMode);
      res.json({ explanations });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CodeLens server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CodeLens server:', err);
  process.exit(1);
});
