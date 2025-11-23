# MasterClass Tracker

This is a [Next.js](https://nextjs.org) project for tracking MasterClass courses, integrated with Notion.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Notion Setup

1.  Create an integration at [https://www.notion.so/my-integrations](https://www.notion.so/my-integrations).
2.  Get the **Internal Integration Secret** (API Key).
3.  Share your MasterClass database with the integration (click "..." on the database page > "Add connections" > select your integration).
4.  Get the **Database ID** from the URL.
5.  Copy `.env.local.example` to `.env.local` and fill in the values.

## Features

-   **Dashboard:** Visual overview of your progress.
-   **Course List:** Filter and sort your courses.
-   **Gamification:** Track your streaks and achievements (Coming Soon).
