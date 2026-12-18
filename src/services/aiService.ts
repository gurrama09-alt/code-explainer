import type { AIAnalysisResult, AnalysisMode, SupportedLanguage } from '../types';

interface AnalyzeCodePayload {
  code: string;
  language: SupportedLanguage;
  mode: AnalysisMode;
}

export async function analyzeCodeWithAI(
  payload: AnalyzeCodePayload
): Promise<AIAnalysisResult> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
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
