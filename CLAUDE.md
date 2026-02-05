# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

EZ Lean Audit App is a Thai-language Production Line Audit System for lean manufacturing audits across factory production lines. Built with React 18, TypeScript, and Supabase backend.

## Development Commands

```bash
npm run dev       # Start Vite dev server (port 5173)
npm run build     # TypeScript compile + Vite build
npm run lint      # ESLint with strict rules (--max-warnings 0)
npm run preview   # Preview production build
```

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui (Radix UI primitives)
- **Forms**: React Hook Form + Zod validation
- **State**: TanStack Query (React Query) for server state
- **Backend**: Supabase (PostgreSQL + Real-time)
- **Charts**: Recharts
- **Excel Export**: xlsx library

## Architecture

### Route Structure
- `/` → redirects to dashboard
- `/dashboard` → Analytics with charts
- `/audit` → New audit form
- `/audit/:id` → Edit existing audit
- `/history` → Audit history with export
- `/reports` → Reports page
- `/management` → CRUD for factories, lines, items

### Key Directories
- `src/hooks/` - React Query hooks for all data operations (useAuditSessions, useFactories, useProductionLines, etc.)
- `src/pages/` - Page components matching routes
- `src/components/ui/` - shadcn/ui components
- `src/lib/supabase.ts` - Supabase client initialization
- `src/lib/database.types.ts` - TypeScript types for database schema
- `src/utils/` - Scoring logic, constants, Excel export

### Database Schema (6 tables)
- `factories` - 6 factories (G1, G2, G3, G4, TRM, EA)
- `production_lines` - Lines per factory
- `audit_categories` - 4 categories (A, B, C, D)
- `audit_items` - 25 items grouped by category
- `audit_sessions` - Audit records with scoring
- `audit_responses` - Individual item responses

### Scoring System
- Max score: 50 points (25 items × 2 max each)
- Performance levels: Red (<80%), Yellow (80-99%), Green (100%), Blue (>100%)

## Configuration Notes

- TypeScript strict mode enabled with `noUnusedLocals`, `noUnusedParameters`
- Path alias: `@/*` maps to `./src/*`
- React Query: 5-minute stale time, no refetch on window focus, 1 retry
- Environment variables required: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

## UI Patterns

- Use `cn()` from `src/lib/utils.ts` for conditional class composition
- Components use Tailwind with class-variance-authority for variants
- Thai language UI throughout - maintain Thai text in user-facing strings
- Uses Sarabun font for Thai text
