# Finance Dashboard UI

A clean, responsive finance dashboard built with React + Vite + TypeScript.  
This project uses mock data and focuses on UI structure, interactivity, and clear state management.

## Features

- Dashboard overview with summary cards:
  - Total Balance
  - Total Income
  - Total Expenses
- Time-based visualization:
  - Monthly balance trend (line chart)
- Categorical visualization:
  - Spending breakdown by category (pie chart)
- Transactions section:
  - List with date, description, amount, category, and type
  - Search
  - Type filter
  - Sorting (date and amount)
- Simulated role-based UI:
  - Viewer: read-only
  - Admin: can add transactions via form
- Insights section:
  - Highest spending category
  - Monthly spending comparison
  - Cash-flow observation
- Responsive design for desktop/tablet/mobile
- Graceful empty states for charts and filtered lists

## Tech Stack

- React
- TypeScript
- Vite
- Recharts
- Plain CSS

## State Management Approach

State is handled with React hooks and memoized selectors:

- `transactions` as the source data
- `role` to simulate permissions
- `search`, `typeFilter`, and `sortBy` for table controls
- memoized derived data for:
  - summary metrics
  - monthly trend
  - category breakdown
  - insights

This keeps the logic simple, predictable, and easy to scale.

## Setup

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

The generated output in `dist` is ready for deployment on Vercel.

## Deploy to Vercel

1. Push this project to a Git repository.
2. Import the repo in Vercel.
3. Vercel auto-detects Vite settings.
4. Build command: `npm run build`
5. Output directory: `dist`

## Notes

- No backend is required; all data is mocked in the frontend.
- The code is intentionally straightforward and not over-engineered.
