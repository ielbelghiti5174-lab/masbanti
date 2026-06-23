-- Migration 002: Pressing Manager Features
-- Adds service_type to orders and order_items
-- Adds new statuses support
-- Adds authorized person fields

-- Add service_type to orders if missing
ALTER TABLE orders ADD COLUMN IF NOT EXISTS service_type TEXT DEFAULT 'lavage_repassage';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS authorized_person_name TEXT DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS authorized_person_relation TEXT DEFAULT '';

-- Add service_type to order_items if missing  
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS service_type TEXT DEFAULT 'lavage_repassage';

-- Note: SQLite uses:
-- ALTER TABLE orders ADD COLUMN service_type TEXT DEFAULT 'lavage_repassage';
-- (IF NOT EXISTS not supported in SQLite, handled programmatically in database.py)

-- New statuses: received, in_progress, washed, ironed, ready, picked_up, cancelled
-- These are stored as TEXT in global_status column (already exists)

-- Update old 'completed' status to 'picked_up' for consistency
-- UPDATE orders SET global_status='picked_up' WHERE global_status='completed';
