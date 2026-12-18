import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleAnalyzeRequest } from './api/_analyzeHandler';

function localAnalyzeApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'local-analyze-api',
    configureServer(server) {
      server.middlewares.use('/api/analyze', (req, res) => {
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8');
            const body = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
            const result = await handleAnalyzeRequest({
              method: req.method,
              body,
              authHeader: req.headers.authorization,
              env,
            });
            res.statusCode = result.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result.body));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Server error',
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), localAnalyzeApiPlugin(env)],
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            supabase: ['@supabase/supabase-js'],
            monaco: ['@monaco-editor/react'],
          },
        },
      },
    },
  };
});
