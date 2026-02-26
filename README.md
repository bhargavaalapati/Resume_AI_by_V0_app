# AI Resume Analyzer

A Next.js 13 application that allows users to upload resumes, analyze them using Google Gemini AI, store the results in Supabase, and match candidates against job postings.

## Features

- User authentication with NextAuth (email/password)
- Resume upload and storage in Supabase
- Automated resume analysis using Google Gemini generative AI
- Job posting ingestion and matching against analyzed resumes
- Dashboard for users to view their resumes, analyses, and job matches

## Setup

1. **Clone the repository:**

   ```bash
   git clone <repo-url>
   cd AI_Resume_Analyzer
   ```

2. **Install dependencies:**

   ```bash
   pnpm install
   # or npm install / yarn
   ```

3. **Environment variables**
   Copy `.env.example` to `.env.local` and fill in the values:

   ```text
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   GOOGLE_GEMINI_API_KEY=
   NEXTAUTH_SECRET=
   ```

   > **Note:** `.env.example` is just a template. You must create a real
   > environment file (e.g. `.env.local`) with your secrets before running
   > the app. `next` automatically loads `.env.local`.

4. **Supabase setup**
   - Create a Supabase project and generate API keys
   - Run `node scripts/setup-database.js` to create tables and seed data
   - Make sure the `resumes` storage bucket exists

5. **Run the development server**

   ```bash
   pnpm dev
   ```

6. Navigate to `http://localhost:3000` and sign up!

## Testing

This project uses [Vitest](https://vitest.dev/) for unit and integration tests. To run the test suite:

```bash
pnpm test
```

A sample test can be found under `tests/`.

## Linting & Formatting

- ESLint is configured with Next.js rules. Run `pnpm lint`
- Prettier is used via the existing configuration or your editor integration.

## CI

A GitHub Actions workflow (`.github/workflows/ci.yml`) runs lint, build, and tests on each push and pull request.

## Roadmap / TODOs

- Support additional resume file formats (DOCX, TXT)
- Allow users to export match results as CSV
- Add user settings page for profile and notification preferences
- Improve PDF-to-text conversion with a proper library

Feel free to contribute or open an issue!
