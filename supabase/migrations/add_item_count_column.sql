-- Migration: Add item_count column to audit_sessions
-- This enables dynamic scoring based on actual item count at time of audit

-- Add item_count column with default value of 25 for backward compatibility
ALTER TABLE audit_sessions ADD COLUMN IF NOT EXISTS item_count INTEGER DEFAULT 25;

-- Set a comment explaining the column
COMMENT ON COLUMN audit_sessions.item_count IS 'Number of audit items at the time of this audit session. Used for dynamic percentage calculation.';
