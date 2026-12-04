# SpendWise — AI Expense Tracker

SpendWise is a responsive fintech expense tracking web application built with React, Vite, Tailwind CSS, Recharts, and Google Gemini via Netlify Functions.

## Features

- **Expense CRUD**: Add, edit, and delete expenses (`amount`, `category`, `date`, `note`) with validation and INR (`₹`) formatting.
- **Persistent Storage**: Automatically saves and restores records from browser `localStorage` (`spendwise_expenses_v1`) with corruption recovery and a **Clear All** option.
- **Dynamic Analytics & Charts**:
  - 4 KPI summary cards (Total Monthly Spending, Transactions, Average Expense, Highest Category).
  - Category-wise doughnut chart with percentages and legend.
  - 6-month spending trend bar chart ending on the selected month.
- **Search, Filter & Sort**: Filter by month and category, search by note or category, and sort transactions by date.
- **Demo Data**: One-click **Load Demo Data** generates 45 realistic Indian spending records relative to the current date without duplicating records or overwriting user data unprompted.
- **AI Spending Insights**: Sends aggregated monthly statistics (never personal notes) to a secure Netlify serverless function (`netlify/functions/insights.js`) powered by the Google Gemini API, with loading, error/retry, outdated-summary detection, and a clearly labelled offline rule-based fallback.

## Architecture

```text
User → React Frontend ↔ Browser localStorage (spendwise_expenses_v1)
         │
         ▼ (aggregated monthly stats only)
Netlify Function (/.netlify/functions/insights) → Google Gemini API
```

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables (for AI insights)**

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   Set your server-side variables in `.env`:

   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

   > **Security Note:** Never prefix `GEMINI_API_KEY` with `VITE_`, and never commit `.env` to GitHub.

3. **Run locally (Frontend + AI Insights)**

   ```bash
   npm run dev
   ```

   `vite.config.js` includes a dev-only middleware that serves `/.netlify/functions/insights` locally using your `.env` file, so everything (including live Gemini AI Insights) works directly with `npm run dev`.

4. **Production build**

   ```bash
   npm run build
   ```

## Deploying to Netlify

1. Push this repository to GitHub (`.gitignore` excludes `node_modules`, `dist`, and `.env`).
2. Log in to [Netlify](https://app.netlify.com/), click **Add new site → Import an existing project**, and connect your GitHub repository.
3. Netlify reads `netlify.toml` automatically:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`
4. In Netlify **Site configuration → Environment variables**, add:
   - `GEMINI_API_KEY` = your Gemini API key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` (or another supported Gemini model ID)
5. Trigger a deploy and test the live URL.

> **Public Endpoint Quota Note:** Because SpendWise has no user login, `/.netlify/functions/insights` is a public endpoint on your deployed site. Heavy automated traffic could consume your Gemini API quota; you can set spending/rate quotas in Google AI Studio or add Netlify rate limiting if needed.
