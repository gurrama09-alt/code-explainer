import { getCurrentSession } from './authService';
import type { AIAnalysisResult, AnalysisMode, SupportedLanguage } from '../types';

interface AnalyzeCodePayload {
  code: string;
  language: SupportedLanguage;
  mode: AnalysisMode;
}

export async function analyzeCodeWithAI(
  payload: AnalyzeCodePayload
): Promise<AIAnalysisResult> {
  const session = await getCurrentSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }

  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `AI analysis request failed (${response.status}).`;
    throw new Error(message);
  }

  return data as AIAnalysisResult;
}
