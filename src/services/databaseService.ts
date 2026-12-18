import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  AIAnalysisResult,
  CodeExplanationRecord,
  LearningProgressRecord,
  LessonCompletionStatus,
  SupportedLanguage,
  UserProfile,
} from '../types';

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    );
  }
  return supabase;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, email, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    uid: data.id,
    fullName: data.full_name || 'Student',
    email: data.email || '',
    photoURL: null,
    createdAt: data.created_at ? new Date(data.created_at) : undefined,
  };
}

export async function upsertUserProfile(profile: {
  uid: string;
  fullName: string;
  email: string;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('profiles').upsert({
    id: profile.uid,
    full_name: profile.fullName,
    email: profile.email,
  });
  if (error) throw new Error(error.message);
}

export async function saveCodeExplanation(params: {
  userId: string;
  programmingLanguage: SupportedLanguage;
  originalCode: string;
  analysis: AIAnalysisResult;
}): Promise<string> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('code_explanations')
    .insert({
      user_id: params.userId,
      code_title: params.analysis.codeTitle || `${params.programmingLanguage} Code Analysis`,
      programming_language: params.programmingLanguage,
      original_code: params.originalCode,
      explanation: params.analysis,
      corrected_code: params.analysis.correctedCode || '',
      errors_found: params.analysis.errorsFound?.length || 0,
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  return data.id;
}

export async function getUserCodeExplanations(
  userId: string
): Promise<CodeExplanationRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('code_explanations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return (data || []).map((row) => {
    const exp = (row.explanation || {}) as Partial<AIAnalysisResult>;
    return {
      id: row.id,
      userId: row.user_id,
      codeTitle: row.code_title || exp.codeTitle || 'Untitled Code',
      programmingLanguage: row.programming_language as SupportedLanguage,
      originalCode: row.original_code || '',
      codeOverview: exp.codeOverview || '',
      lineByLineExplanation: exp.lineByLineExplanation || [],
      errorsFound: exp.errorsFound || [],
      noErrorsMessage: exp.noErrorsMessage ?? null,
      correctedCode: row.corrected_code || exp.correctedCode || '',
      changesSummary: exp.changesSummary || [],
      improvementSuggestions: exp.improvementSuggestions || [],
      programmingConcepts: exp.programmingConcepts || [],
      analysisNote: exp.analysisNote || '',
      createdAt: new Date(row.created_at),
    };
  });
}

export async function deleteCodeExplanation(explanationId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('code_explanations')
    .delete()
    .eq('id', explanationId);
  if (error) throw new Error(error.message);
}

export async function getLearningProgress(
  userId: string
): Promise<LearningProgressRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('learning_progress')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return (data || []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    topic: row.topic,
    programmingLanguage: '',
    completionStatus: row.completion_status as LessonCompletionStatus,
    createdAt: row.created_at ? new Date(row.created_at) : undefined,
  }));
}

export async function upsertLearningProgress(params: {
  userId: string;
  topic: string;
  completionStatus: LessonCompletionStatus;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('learning_progress').upsert(
    {
      user_id: params.userId,
      topic: params.topic,
      completion_status: params.completionStatus,
    },
    { onConflict: 'user_id,topic' }
  );
  if (error) throw new Error(error.message);
}
