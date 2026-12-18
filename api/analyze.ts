import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { createClient } from '@supabase/supabase-js';

const SUPPORTED_LANGUAGES = [
  'Python',
  'Java',
  'C',
  'C++',
  'JavaScript',
  'HTML',
  'CSS',
  'PHP',
  'SQL',
] as const;

type AnalysisMode = 'explain' | 'errors' | 'improve';

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    codeTitle: {
      type: SchemaType.STRING,
      description: 'A short, beginner-friendly title summarizing the code (3-7 words).',
    },
    codeOverview: {
      type: SchemaType.STRING,
      description: 'Simple English explanation of what the entire program does and its main purpose.',
    },
    lineByLineExplanation: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          lineNumber: { type: SchemaType.INTEGER },
          originalCode: { type: SchemaType.STRING },
          explanation: { type: SchemaType.STRING },
          purpose: { type: SchemaType.STRING },
        },
        required: ['lineNumber', 'originalCode', 'explanation', 'purpose'],
      },
    },
    errorsFound: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          lineNumber: { type: SchemaType.INTEGER, nullable: true },
          severity: {
            type: SchemaType.STRING,
            enum: ['syntax_error', 'logical_issue', 'runtime_risk'],
          },
          title: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
          whyItOccurs: { type: SchemaType.STRING },
          howToFix: { type: SchemaType.STRING },
        },
        required: ['severity', 'title', 'description', 'whyItOccurs', 'howToFix'],
      },
    },
    noErrorsMessage: {
      type: SchemaType.STRING,
      nullable: true,
    },
    correctedCode: {
      type: SchemaType.STRING,
    },
    changesSummary: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    improvementSuggestions: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          category: {
            type: SchemaType.STRING,
            enum: ['best_practice', 'performance', 'readability', 'alternative'],
          },
          title: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
        },
        required: ['category', 'title', 'description'],
      },
    },
    programmingConcepts: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          concept: { type: SchemaType.STRING },
          explanation: { type: SchemaType.STRING },
          example: { type: SchemaType.STRING },
        },
        required: ['concept', 'explanation', 'example'],
      },
    },
    analysisNote: {
      type: SchemaType.STRING,
    },
  },
  required: [
    'codeTitle',
    'codeOverview',
    'lineByLineExplanation',
    'errorsFound',
    'correctedCode',
    'changesSummary',
    'improvementSuggestions',
    'programmingConcepts',
    'analysisNote',
  ],
};

const SYSTEM_PROMPT = `You are an expert programming teacher who specializes in teaching beginners.

Your task is to analyze the programming code submitted by the user.

Explain every line of code using very simple English.

Identify syntax errors, possible logical errors, and runtime risks.

For every identified error:
1. Mention the line number.
2. Explain the problem.
3. Explain why it occurs.
4. Provide the corrected code.

Suggest improvements and explain programming concepts.

Assume the user is a complete beginner.
Avoid unnecessary technical terminology. If technical words are required, explain their meaning.
Never invent errors or claim code was executed when it was only analyzed.
If the submitted code is valid and has no obvious errors, return an empty errorsFound array and set noErrorsMessage to "No obvious syntax or logical errors were detected in this code."
Clearly distinguish confirmed syntax errors (severity: "syntax_error") from possible logical issues (severity: "logical_issue") and potential runtime risks (severity: "runtime_risk").`;

export interface AnalyzeHandlerInput {
  method?: string;
  body: Record<string, unknown>;
  authHeader?: string;
  env: Record<string, string | undefined>;
}

export async function handleAnalyzeRequest(
  input: AnalyzeHandlerInput
): Promise<{ status: number; body: Record<string, unknown> }> {
  if (input.method !== 'POST') {
    return { status: 405, body: { error: 'Method not allowed. Use POST.' } };
  }

  const supabaseUrl =
    input.env.VITE_SUPABASE_URL ||
    input.env.SUPABASE_URL ||
    'https://wxjbcfigtxkubivnkwjz.supabase.co';
  const supabaseAnonKey =
    input.env.VITE_SUPABASE_ANON_KEY ||
    input.env.SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4amJjZmlndHhrdWJpdm5rd2p6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1Nzk1MjEsImV4cCI6MjExMzE1NTUyMX0.PuCD3pDLnbTelR17tXsIT8E7cK0nhJ5LNU8z4Gb10fo';
  const geminiApiKey = input.env.GEMINI_API_KEY;

  if (!geminiApiKey || geminiApiKey.startsWith('your_')) {
    return {
      status: 500,
      body: {
        error:
          'GEMINI_API_KEY is not configured on the server. Add it to your .env or Vercel Environment Variables.',
      },
    };
  }

  if (supabaseUrl && supabaseAnonKey) {
    const token = input.authHeader?.replace(/^Bearer\s+/i, '');
    if (!token) {
      return { status: 401, body: { error: 'Authentication required. Please sign in.' } };
    }
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: userData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !userData.user) {
      return {
        status: 401,
        body: { error: 'Invalid or expired session. Please sign in again.' },
      };
    }
  }

  const code = typeof input.body.code === 'string' ? input.body.code : '';
  const language = typeof input.body.language === 'string' ? input.body.language : '';
  const mode: AnalysisMode =
    input.body.mode === 'errors' || input.body.mode === 'improve'
      ? input.body.mode
      : 'explain';

  if (!code.trim()) {
    return { status: 400, body: { error: 'Please provide some code to analyze.' } };
  }

  if (code.length > 20000) {
    return {
      status: 400,
      body: { error: 'Code is too long. Please submit 20,000 characters or fewer.' },
    };
  }

  if (!SUPPORTED_LANGUAGES.includes(language as (typeof SUPPORTED_LANGUAGES)[number])) {
    return {
      status: 400,
      body: {
        error: `Unsupported language "${language}". Supported: ${SUPPORTED_LANGUAGES.join(', ')}.`,
      },
    };
  }

  const modeFocus =
    mode === 'errors'
      ? 'Primary focus: Carefully check for syntax errors, logical issues, missing declarations, and runtime risks.'
      : mode === 'improve'
        ? 'Primary focus: Provide actionable beginner-friendly improvements, cleaner structure, and an improved correctedCode version.'
        : 'Primary focus: Explain every non-empty line in simple, encouraging English for a complete beginner.';

  try {
    const genAI = new GoogleGenerativeAI(geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash-lite',
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema as never,
        temperature: 0.2,
      },
    });

    const userPrompt = `Programming Language: ${language}
Analysis Mode: ${mode.toUpperCase()}
${modeFocus}

Submitted Code:
\`\`\`${language.toLowerCase()}
${code}
\`\`\``;

    const result = await model.generateContent(userPrompt);
    const rawText = result.response.text();
    if (!rawText) {
      throw new Error('Empty response received from Gemini API.');
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    return { status: 200, body: parsed };
  } catch (err) {
    console.error('Gemini API error:', err);
    const message =
      err instanceof Error ? err.message : 'Unexpected error during AI analysis.';
    return { status: 500, body: { error: `AI analysis failed: ${message}` } };
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const result = await handleAnalyzeRequest({
    method: req.method,
    body: (req.body || {}) as Record<string, unknown>,
    authHeader: req.headers.authorization,
    env: process.env,
  });
  return res.status(result.status).json(result.body);
}
