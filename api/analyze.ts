import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleAnalyzeRequest } from './_analyzeHandler';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const result = await handleAnalyzeRequest({
    method: req.method,
    body: (req.body || {}) as Record<string, unknown>,
    authHeader: req.headers.authorization,
    env: process.env,
  });
  return res.status(result.status).json(result.body);
}
