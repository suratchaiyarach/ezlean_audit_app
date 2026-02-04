# ระบบตรวจประเมินไลน์การผลิต (EZ Lean Audit System)

Production Line Audit System built with React, TypeScript, Tailwind CSS, and Supabase.

## Features

- ✅ **Audit Form**: Comprehensive audit form with 25 items across 4 categories (A, B, C, D)
- ✅ **Factory & Line Management**: 6 factories (G1, G2, G3, G4, TRM, EA) with multiple production lines
- ✅ **Real-time Scoring**: Automatic score calculation and performance level determination
- ✅ **Draft & Submit**: Save drafts and submit completed audits
- 🔄 **Dashboard**: Analytics and charts (Coming Soon)
- 🔄 **History**: Audit history with search and export (Coming Soon)
- 🔄 **Reports**: Comprehensive reports with PDF export (Coming Soon)
- 🔄 **Photo Upload**: Attach photos to audit items (Coming Soon)

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **Backend**: Supabase (PostgreSQL + Real-time)
- **Forms**: React Hook Form + Zod validation
- **State Management**: TanStack Query (React Query)
- **Icons**: Lucide React
- **Charts**: Recharts (for dashboard)

## Database Schema

- `factories` - 6 factories (G1-G4, TRM, EA)
- `production_lines` - Production lines per factory
- `audit_categories` - 4 categories (A, B, C, D)
- `audit_items` - 25 audit items (8 + 9 + 4 + 4)
- `audit_sessions` - Audit records
- `audit_responses` - Responses for each audit item

## Prerequisites

- Node.js 18+ and npm
- Supabase account with database setup

## Setup Instructions

### 1. Database Setup

1. Go to your Supabase project: https://tbsycrjxzxmnzkjkwnke.supabase.co
2. Navigate to SQL Editor
3. Copy and run the contents of `supabase_schema.sql`
4. Verify that 6 tables are created with sample data

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

The `.env.local` file is already configured with your Supabase credentials.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   └── layout/          # Layout components
├── hooks/               # React Query hooks
├── lib/                 # Core utilities
│   ├── supabase.ts     # Supabase client
│   ├── database.types.ts # TypeScript types
│   └── utils.ts        # Helper functions
├── pages/              # Page components
│   ├── AuditForm.tsx   # Main audit form ✅
│   ├── Dashboard.tsx   # Analytics dashboard 🔄
│   ├── History.tsx     # Audit history 🔄
│   └── Reports.tsx     # Reports page 🔄
├── utils/              # Utility functions
│   ├── scoring.ts      # Score calculation
│   └── constants.ts    # App constants
├── App.tsx
├── main.tsx
└── index.css
```

## Scoring System

- **Score per item**: 0 (ไม่ได้ใช้), 1 (ใช้), 2 (ทำดีกว่ามาตรฐาน)
- **Maximum score**: 50 points (25 items × 2)
- **Percentage**: (total_score / 50) × 100

### Performance Levels

- **< 80%** (Red): ไม่ได้ทำตามระบบ
- **80-99%** (Yellow): ทำตามระบบแต่ยังไม่ได้ตามเป้าหมาย
- **100%** (Green): Follow ตามระบบและได้ผลตามเป้าหมาย
- **> 100%** (Blue): Beyond expectation

## Audit Categories

### Category A - Input (8 items)
การเตรียมความพร้อมก่อนการผลิต

### Category B - Process (9 items)
การปฏิบัติตามมาตรฐานกระบวนการ

### Category C - Output (4 items)
ผลการดำเนินงานและประสิทธิภาพ

### Category D - Action (4 items)
การวิเคราะห์และแผนการปรับปรุง

## Usage

### Creating a New Audit

1. Navigate to "แบบฟอร์มตรวจประเมิน"
2. Select Factory and Production Line
3. Enter auditor information and date
4. Fill in scores for all 25 items
5. Add optional notes for each item
6. Save as draft or submit completed audit

### Viewing Score Summary

The score summary updates in real-time as you fill the form:
- Total score out of 50
- Percentage
- Performance level with color coding

## Next Steps (Roadmap)

- [ ] Dashboard with charts and analytics
- [ ] Audit history table with search and filters
- [ ] Excel export functionality
- [ ] Reports page with PDF export
- [ ] Photo upload for audit items
- [ ] User authentication
- [ ] Mobile responsive improvements
- [ ] Real-time collaboration features

## License

Proprietary - EZ Lean
