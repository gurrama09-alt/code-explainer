export type SupportedLanguage =
  | 'Python'
  | 'Java'
  | 'C'
  | 'C++'
  | 'JavaScript'
  | 'HTML'
  | 'CSS'
  | 'PHP'
  | 'SQL';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  'Python',
  'Java',
  'C',
  'C++',
  'JavaScript',
  'HTML',
  'CSS',
  'PHP',
  'SQL',
];

export type AnalysisMode = 'explain' | 'errors' | 'improve';

export interface LineExplanation {
  lineNumber: number;
  originalCode: string;
  explanation: string;
  purpose: string;
}

export interface DetectedError {
  lineNumber?: number | null;
  severity: 'syntax_error' | 'logical_issue' | 'runtime_risk';
  title: string;
  description: string;
  whyItOccurs: string;
  howToFix: string;
}

export interface ImprovementSuggestion {
  category: 'best_practice' | 'performance' | 'readability' | 'alternative';
  title: string;
  description: string;
}

export interface ProgrammingConcept {
  concept: string;
  explanation: string;
  example: string;
}

export interface AIAnalysisResult {
  codeTitle: string;
  codeOverview: string;
  lineByLineExplanation: LineExplanation[];
  errorsFound: DetectedError[];
  noErrorsMessage?: string | null;
  correctedCode: string;
  changesSummary: string[];
  improvementSuggestions: ImprovementSuggestion[];
  programmingConcepts: ProgrammingConcept[];
  analysisNote: string;
}

export interface CodeExplanationRecord {
  id: string;
  userId: string;
  codeTitle: string;
  programmingLanguage: SupportedLanguage;
  originalCode: string;
  codeOverview: string;
  lineByLineExplanation: LineExplanation[];
  errorsFound: DetectedError[];
  noErrorsMessage?: string | null;
  correctedCode: string;
  changesSummary?: string[];
  improvementSuggestions: ImprovementSuggestion[];
  programmingConcepts: ProgrammingConcept[];
  analysisNote?: string;
  createdAt: Date;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  photoURL: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type LessonCompletionStatus = 'not_started' | 'in_progress' | 'completed';

export interface LearningProgressRecord {
  id: string;
  userId: string;
  topic: string;
  programmingLanguage: string;
  completionStatus: LessonCompletionStatus;
  createdAt?: Date;
}

export interface UserSettings {
  userId: string;
  theme: 'dark' | 'light';
  preferredLanguage: SupportedLanguage;
  updatedAt?: Date;
}

export interface CodeTemplate {
  id: string;
  title: string;
  language: SupportedLanguage;
  description: string;
  badge?: 'Working Example' | 'Has Error' | 'Starter';
  expectedOutput?: string;
  code: string;
}

export interface LearningLesson {
  id: string;
  title: string;
  language: string;
  category: string;
  level: 'Beginner' | 'Intermediate';
  duration: string;
  summary: string;
  explanation: string;
  exampleCode: string;
  expectedOutput: string;
  practiceQuestions: {
    question: string;
    hint: string;
    answer: string;
  }[];
  exercise: {
    prompt: string;
    starterCode: string;
    language: SupportedLanguage;
  };
}
