-- =============================================================
-- URGENT: Add order_id column to existing orders table
-- Run this in Supabase SQL Editor immediately
-- =============================================================

-- Step 1: Add the order_id column
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS order_id VARCHAR(50);

-- Step 2: Populate order_id for any existing orders (if needed)
-- This generates a unique ID for existing orders
UPDATE public.orders 
SET order_id = 'BW-' || EXTRACT(EPOCH FROM created_at)::BIGINT * 1000 || '-' || SUBSTRING(id::TEXT, 1, 8)
WHERE order_id IS NULL;

-- Step 3: Add unique constraint
ALTER TABLE public.orders 
ADD CONSTRAINT orders_order_id_unique UNIQUE (order_id);

-- Step 4: Make it NOT NULL (required for new orders)
ALTER TABLE public.orders 
ALTER COLUMN order_id SET NOT NULL;

-- =============================================================
-- Done! Refresh your Supabase dashboard and try checkout again.
-- =============================================================


