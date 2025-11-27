# Ingreedyent - Next.js Recipe API (App Router)

This is a minimal Next.js (App Router) project that exposes a serverless API route
at `/api/recipe` which calls the OpenAI API to generate a recipe from a list of ingredients.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create an `.env.local` file in the project root with your OpenAI key:
   ```
   OPENAI_API_KEY=sk-...
   ```

3. Run dev server:
   ```bash
   npm run dev
   ```

4. Open http://localhost:3000 to see the demo frontend.

## Files of interest

- `app/api/recipe/route.js` — the serverless API route (POST).
- `app/page.jsx` — a tiny frontend UI to test sending ingredients and receiving a recipe.

## Notes for Vercel
Push to GitHub and connect the repo to Vercel. Vercel auto-detects Next.js and will deploy.
Make sure to set the `OPENAI_API_KEY` environment variable in the Vercel project settings.