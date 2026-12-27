# UniHub Client

UniHub is an academic ecosystem web application (Next.js 16 + React 19) connecting students, faculty, and administrators. It supports academic pitches, classrooms, curriculum/resources, task workspaces, an in-browser code sandbox, and admin analytics.

## Tech Stack

- Next.js 16 (App Router), React 19
- Tailwind CSS 4, HeroUI, Framer Motion
- MongoDB (via Better Auth), Better Auth (Google OAuth + credentials)
- Cloudinary (image uploads), Monaco Editor, Recharts, jszip

## Getting Started

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root (see Environment Variables below), then run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
MONGO_DB_URI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_BASE_URL=http://localhost:8000
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
INTERNAL_API_SECRET=
```

## Scripts

- `npm run dev` — start development server
- `npm run build` — production build
- `npm run start` — start production server
- `npm run lint` — run ESLint

## Features

- Authentication: student/faculty/admin roles via Better Auth (Google OAuth + email/password)
- Pitches: create, browse, join requests, supervisor assignment, pitch workspaces with Kanban tasks
- Classrooms & Curriculum: classroom management and curriculum resources
- Sandbox: in-browser code editor (Monaco) with execution API
- Admin: user management, growth analytics
- Faculty/Student dashboards with profiles and resources

## Project Structure

```
src/
  app/          # Next.js App Router pages & API routes
  components/   # UI components
  lib/          # API helpers, auth, actions, constants
```

## Backend

The client expects a backend API (default `http://localhost:8000`). Set `NEXT_PUBLIC_BASE_URL` accordingly.

## Deployment

Deploy on Vercel or any Node.js host. Run `npm run build` then `npm run start`.
