import { Code2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LogoProps {
  to?: string;
  compact?: boolean;
}

export function Logo({ to = '/', compact = false }: LogoProps) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/30 transition-transform duration-200 group-hover:scale-105">
        <Code2 className="h-5 w-5 text-white" />
        <Sparkles className="absolute -top-1 -right-1 h-3.5 w-3.5 text-amber-300" />
      </div>
      {!compact && (
        <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          Code Explainer <span className="gradient-text">AI</span>
        </span>
      )}
    </Link>
  );
}
