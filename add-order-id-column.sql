-- =============================================================
-- Migration: Add order_id column to existing orders table
-- Run this if you already have an orders table without order_id
-- =============================================================

-- Add order_id column to existing orders table
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS order_id VARCHAR(50);

-- Make it unique (after adding, you may need to populate existing rows first)
-- ALTER TABLE public.orders ADD CONSTRAINT orders_order_id_unique UNIQUE (order_id);

-- Optional: Populate order_id for existing orders (if any)
-- UPDATE public.orders 
-- SET order_id = 'BW-' || EXTRACT(EPOCH FROM created_at)::BIGINT * 1000 || '-' || SUBSTRING(id::TEXT, 1, 8)
-- WHERE order_id IS NULL;

-- Make it NOT NULL after populating (uncomment when ready)
-- ALTER TABLE public.orders ALTER COLUMN order_id SET NOT NULL;

-- =============================================================
-- Note: If you have existing orders, you may want to:
-- 1. First run the UPDATE to populate order_id for existing rows
-- 2. Then add the UNIQUE constraint
-- 3. Then set NOT NULL
-- =============================================================


