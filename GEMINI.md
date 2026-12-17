# Project: Portfolio Anra

Read [the Antigravity handoff](docs/ANTIGRAVITY.md) and [AGENTS.md](AGENTS.md) before editing. The handoff links to screenshots of the current design and records the owner's latest decisions. Preserve the current working tree, including untracked source files.

A modern portfolio website for Anra, featuring a sleek landing page and a robust admin dashboard for content management.

## Project Overview

- **Purpose**: Showcase professional projects, work experience, and technical skills.
- **Tech Stack**:
  - **Frontend**: React 19, Vite, Tailwind CSS 4, React Router 7.
  - **Backend**: Supabase for data, auth, project and profile media. Cloudinary for new gallery uploads.
  - **Utilities**: Motion, Canvas 2D, Lucide React and custom hooks.

## Getting Started

### Prerequisites
- Node.js (Latest LTS recommended)
- Supabase Account and Project

### Installation
```bash
npm install
```

### Environment Setup
Keep existing local settings. See [.env.example](.env.example) and [README.md](README.md) for local and deployment configuration. Keep Cloudinary secrets server-side.

### Commands
- `npm run dev`: Starts the Vite development server.
- `npm run build`: Compiles the application for production.
- `npm run lint`: Checks for linting errors using ESLint.
- `npm run preview`: Previews the production build locally.

## Database & Backend

The database schema is defined in `supabase-setup.sql`. It includes:
- **Tables**: `projects`, `experiences`, `skills`, `profile`, `profile_images`, `achievements`, `gallery`.
- **Security**: Public reads and admin-only writes via RLS. Admin access requires `app_metadata.portfolio_admin === true`.
- **Storage**: Supabase buckets `project-images` and `profile-images`. New gallery images use Cloudinary via `/api/gallery-sign`.

## Project Structure

- `src/pages/`: Contains the main routes:
  - `Home.jsx`: The main public landing page.
  - `Login.jsx`: Admin login portal.
  - `admin/`: Dashboard and management interfaces (`ProjectsManager`, `ExperiencesManager`, `SkillsManager`).
- `src/components/`:
  - `layout/`: Shared layouts like `AdminLayout` and `ProtectedRoute`.
- `src/hooks/`: Custom hooks like `useAuth` for authentication state and `useScrollReveal` for animations.
- `src/lib/`: Client initializations, specifically `supabase.js`.
- `public/`: Static assets including CV and favicon.

## Conventions & Guidelines

- **Styling**: Preserve the public design in `src/pages/portfolio.css`. The admin uses Tailwind CSS 4 utilities.
- **Components**: Prefer functional components and React Hooks.
- **Database**: When modifying the schema, update `supabase-setup.sql` to maintain consistency.
- **Motion**: See `useChoreography.js`, `useScrollReveal.js` and React Router view transitions in the public pages.
- **Icons**: Use `lucide-react` for consistent iconography.
