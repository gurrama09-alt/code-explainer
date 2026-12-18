# Code Explainer AI

> **"Understand Code. Learn Programming. Build Your Future."**

An AI-powered web application built with **React, TypeScript, Vite, Tailwind CSS, Monaco Editor, Supabase (Auth & PostgreSQL with RLS), Vercel Serverless Functions, and Google Gemini AI** to help programming beginners understand source code line by line in simple English.

---

## Key Features

- **Monaco Code Editor**: Syntax highlighting, line numbers, auto indentation, file upload, copy/clear actions, and example templates across **9 languages** (`Python`, `Java`, `C`, `C++`, `JavaScript`, `HTML`, `CSS`, `PHP`, `SQL`).
- **3 AI Analysis Modes**: **Explain Code**, **Find Errors**, and **Improve Code** powered by Google Gemini AI through a secure Vercel Serverless Function (`/api/analyze`).
- **6-Section Beginner Breakdown**:
  - **A. Code Overview**
  - **B. Line-by-Line Explanation**
  - **C. Error Detection** (distinguishes syntax errors, logical issues, and runtime risks without inventing errors)
  - **D. Corrected Code** (with highlighted changes, copy, and download)
  - **E. Improvement Suggestions**
  - **F. Learn the Concepts**
- **PDF Export**: Download any AI explanation as a formatted PDF study sheet.
- **Supabase Authentication**: Email/Password registration, Login, Google OAuth, Forgot Password, and Protected Dashboard.
- **Supabase PostgreSQL + RLS**: Automatically saves explanations, supports search & language filtering, and tracks lesson completion.
- **Dark & Light Mode**: Modern dark navy + blue/purple SaaS UI with theme toggle.

---

## Project Structure

```
├── api/
│   └── analyze.ts                 # Vercel Serverless Function calling Gemini AI
├── supabase/
│   └── schema.sql                 # PostgreSQL tables, indexes, triggers & RLS policies
├── src/
│   ├── lib/
│   │   └── supabase.ts            # Supabase client initialization
│   ├── services/
│   │   ├── authService.ts         # Supabase Auth (Email, Google, Password Reset)
│   │   ├── databaseService.ts     # Supabase CRUD (profiles, code_explanations, learning_progress)
│   │   └── aiService.ts           # Calls /api/analyze with Supabase session token
│   ├── components/                # AIResultsPanel, DashboardLayout, ProtectedRoute, Logo
│   ├── contexts/                  # AuthContext, ThemeContext, ToastContext
│   ├── data/                      # Sample code templates & beginner lessons
│   ├── pages/                     # Landing, Auth, Dashboard, CodeExplainer, History, Learn, Profile, Settings
│   └── utils/                     # PDF export & Monaco language helpers
├── vercel.json                    # SPA routing configuration for Vercel
└── .env.example                   # Environment variable template
```

---

## Setup & Deployment Instructions

### 1. Create a Supabase Project & Database
1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Open **SQL Editor** in your Supabase dashboard, paste the contents of `supabase/schema.sql`, and click **Run**.
3. Go to **Authentication -> Providers** and ensure **Email** is enabled (and optionally configure **Google** OAuth).

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```
> **Security:** Never prefix `GEMINI_API_KEY` with `VITE_`. It is only read server-side inside `api/analyze.ts`.

### 3. Run Locally
To run both the Vite frontend and the `/api/analyze` serverless function locally:
```bash
npm install
npx vercel dev
```
*(Or run `npm run dev` for frontend-only UI development.)*

### 4. Deploy to Vercel
1. Push your repository to GitHub/GitLab/Bitbucket and import it into [Vercel](https://vercel.com/).
2. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `GEMINI_API_KEY` in **Vercel Project Settings -> Environment Variables**.
3. Click **Deploy**.
