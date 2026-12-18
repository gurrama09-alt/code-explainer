import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bug,
  CheckCircle2,
  Code2,
  Cpu,
  Github,
  Globe,
  History,
  Layers,
  Mail,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Twitter,
  Wand2,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { SUPPORTED_LANGUAGES } from '../types';

const FEATURES = [
  {
    icon: Code2,
    title: 'Line-by-Line Explanations',
    description:
      'Every single line of your code is translated into simple, beginner-friendly English with its exact purpose.',
    color: 'text-blue-400 bg-blue-500/15',
  },
  {
    icon: Bug,
    title: 'Smart Error Detection',
    description:
      'Spots syntax mistakes, missing colons or semicolons, and potential logical issues—without inventing fake bugs.',
    color: 'text-rose-400 bg-rose-500/15',
  },
  {
    icon: Wand2,
    title: 'Corrected & Improved Code',
    description:
      'Get a clean, fixed version of your code with highlighted changes, copy-paste support, and downloadable files.',
    color: 'text-emerald-400 bg-emerald-500/15',
  },
  {
    icon: BookOpen,
    title: 'Learn Core Concepts',
    description:
      'Understand variables, loops, functions, and OOP through interactive lessons, examples, and practice questions.',
    color: 'text-purple-400 bg-purple-500/15',
  },
  {
    icon: History,
    title: 'Cloud History with Supabase',
    description:
      'Every explanation is saved securely to your personal Supabase PostgreSQL history so you can revisit and search anytime.',
    color: 'text-indigo-400 bg-indigo-500/15',
  },
  {
    icon: Cpu,
    title: 'Powered by Gemini AI',
    description:
      'Protected server-side Vercel serverless functions connect to Google Gemini AI while keeping API keys 100% secret.',
    color: 'text-amber-400 bg-amber-500/15',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Paste or Upload Your Code',
    description:
      'Type in our Monaco code editor, upload a source file, or load a beginner template in 9 languages.',
  },
  {
    step: '02',
    title: 'Choose What You Need',
    description:
      'Click Explain Code, Find Errors, or Improve Code to send your snippet to our Gemini AI tutor.',
  },
  {
    step: '03',
    title: 'Learn & Save to Your History',
    description:
      'Read line-by-line breakdowns, review fixes, export a PDF study sheet, and revisit anytime in Supabase.',
  },
];

export function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 overflow-x-hidden">
      {/* Ambient background gradients */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl" />
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-navy-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Logo to="/" />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#home" className="hover:text-blue-500 transition-colors">
              Home
            </a>
            <a href="#features" className="hover:text-blue-500 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-blue-500 transition-colors">
              How It Works
            </a>
            <a href="#about" className="hover:text-blue-500 transition-colors">
              About
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-500 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user ? (
              <Link
                to="/dashboard"
                className="gradient-btn px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?mode=login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="gradient-btn px-4 py-2 rounded-xl text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300"
            aria-label="Toggle navigation menu"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenu && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-4 space-y-3">
            <a
              href="#home"
              onClick={() => setMobileMenu(false)}
              className="block py-1.5 text-sm font-medium"
            >
              Home
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenu(false)}
              className="block py-1.5 text-sm font-medium"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenu(false)}
              className="block py-1.5 text-sm font-medium"
            >
              How It Works
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenu(false)}
              className="block py-1.5 text-sm font-medium"
            >
              About
            </a>
            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Link
                to={user ? '/dashboard' : '/auth?mode=login'}
                className="flex-1 text-center py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
              >
                {user ? 'Dashboard' : 'Login'}
              </Link>
              {!user && (
                <Link
                  to="/auth?mode=register"
                  className="flex-1 text-center py-2 rounded-xl gradient-btn text-sm font-semibold"
                >
                  Sign Up
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative pt-16 pb-20 sm:pt-24 sm:pb-28 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-600 dark:text-indigo-300 text-xs sm:text-sm font-semibold mb-6">
            <Sparkles className="h-4 w-4 text-amber-400" />
            Built for Students &amp; First-Time Programmers
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.12]">
            Understand Code. Learn Programming.{' '}
            <span className="gradient-text">Build Your Future.</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Your AI programming tutor that explains every line of code in simple English,
            catches syntax &amp; logic errors early, and teaches you the concepts behind
            every program.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={user ? '/explainer' : '/auth?mode=register'}
              className="w-full sm:w-auto gradient-btn px-7 py-3.5 rounded-xl font-semibold text-base inline-flex items-center justify-center gap-2"
            >
              Start Explaining Code
              <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-semibold text-base border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-navy-800/60 hover:border-indigo-500/50 transition-colors inline-flex items-center justify-center gap-2"
            >
              Explore Features
            </a>
          </div>

          {/* Code Editor & AI Explanation Preview */}
          <div className="mt-14 max-w-5xl mx-auto glass-card rounded-2xl p-3 sm:p-5 text-left">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-700/60">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-500" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="ml-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  example.py — Python
                </span>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500">
                Live Preview
              </span>
            </div>

            <div className="grid lg:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#0B1120] p-4 font-mono text-xs sm:text-sm text-slate-200 border border-slate-800">
                <div className="flex gap-3">
                  <span className="text-slate-500 select-none">1</span>
                  <span>
                    <span className="text-purple-400">def</span>{' '}
                    <span className="text-blue-400">add</span>(a, b):
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-slate-500 select-none">2</span>
                  <span className="pl-4">
                    <span className="text-purple-400">return</span> a + b
                  </span>
                </div>
                <div className="flex gap-3">
                  <span className="text-slate-500 select-none">3</span>
                  <span>&nbsp;</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-slate-500 select-none">4</span>
                  <span>x = 10</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-slate-500 select-none">5</span>
                  <span>y = 20</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-slate-500 select-none">6</span>
                  <span>result = add(x, y)</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-slate-500 select-none">7</span>
                  <span>
                    <span className="text-amber-300">print</span>(result)
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-100/80 dark:bg-navy-900/80 p-4 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-500">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Beginner Explanation
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">Line 1–2:</strong>{' '}
                  Creates a reusable function named <code>add</code> that takes two numbers
                  and sends back their sum.
                </p>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">Line 4–6:</strong>{' '}
                  Stores 10 and 20 in variables, calls <code>add(10, 20)</code>, and saves{' '}
                  <code>30</code> into <code>result</code>.
                </p>
                <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium pt-1">
                  <CheckCircle2 className="h-4 w-4" />
                  No syntax errors detected • Expected output: 30
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold">
              Everything Beginners Need to{' '}
              <span className="gradient-text">Master Code</span>
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Designed to replace confusion with clarity—whether you are writing your
              first print statement or debugging a loop.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="glass-card rounded-2xl p-6 hover:-translate-y-1 transition-transform duration-200"
                >
                  <div className={`inline-flex p-3 rounded-xl ${feat.color} mb-4`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Go from stuck on an error message to understanding every line in three
              simple steps.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <div key={item.step} className="glass-card rounded-2xl p-6 relative">
                <span className="text-4xl font-extrabold gradient-text opacity-80">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold mt-3 text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Languages */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto glass-card rounded-3xl p-8 sm:p-10 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-500 mb-3">
            <Layers className="h-4 w-4" />
            Multi-Language Support
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold">
            9 Popular Programming Languages Supported
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            Switch seamlessly between languages with full Monaco Editor syntax
            highlighting and tailored AI explanations.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <span
                key={lang}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700/70 text-slate-800 dark:text-slate-200"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold">
            About <span className="gradient-text">Code Explainer AI</span>
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300 leading-relaxed">
            Learning to program can feel overwhelming when error messages are cryptic
            and tutorials skip foundational steps. Code Explainer AI pairs a real
            developer editor (Monaco) with Google Gemini AI and Supabase PostgreSQL
            persistence to act as a patient, always-available coding tutor for students.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo to="/" />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} Code Explainer AI. Built with React, Supabase &amp;
            Gemini AI.
          </p>
          <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
            <a
              href="mailto:support@codeexplainer.ai"
              className="hover:text-blue-500 transition-colors"
              aria-label="Email"
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-blue-500 transition-colors"
              aria-label="GitHub"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-blue-500 transition-colors"
              aria-label="Twitter"
            >
              <Twitter className="h-4 w-4" />
            </a>
            <a
              href="#home"
              className="hover:text-blue-500 transition-colors"
              aria-label="Website"
            >
              <Globe className="h-4 w-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
