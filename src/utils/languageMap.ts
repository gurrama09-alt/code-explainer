import type { SupportedLanguage } from '../types';

export const MONACO_LANGUAGE_MAP: Record<SupportedLanguage, string> = {
  Python: 'python',
  Java: 'java',
  C: 'c',
  'C++': 'cpp',
  JavaScript: 'javascript',
  HTML: 'html',
  CSS: 'css',
  PHP: 'php',
  SQL: 'sql',
};

export const FILE_EXTENSION_MAP: Record<SupportedLanguage, string> = {
  Python: 'py',
  Java: 'java',
  C: 'c',
  'C++': 'cpp',
  JavaScript: 'js',
  HTML: 'html',
  CSS: 'css',
  PHP: 'php',
  SQL: 'sql',
};

export function detectLanguageFromFilename(filename: string): SupportedLanguage | null {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'py':
      return 'Python';
    case 'java':
      return 'Java';
    case 'c':
      return 'C';
    case 'cpp':
    case 'cc':
    case 'cxx':
    case 'hpp':
      return 'C++';
    case 'js':
    case 'mjs':
      return 'JavaScript';
    case 'html':
    case 'htm':
      return 'HTML';
    case 'css':
      return 'CSS';
    case 'php':
      return 'PHP';
    case 'sql':
      return 'SQL';
    default:
      return null;
  }
}
