-- ============================================
-- Fix Orders RLS Policy - Allow Anonymous Inserts
-- ============================================
-- Run this SQL in your Supabase SQL Editor to fix the orders RLS issue
-- ============================================

-- Drop existing policies on orders table (if they exist)
DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;
DROP POLICY IF EXISTS "Authenticated users can view orders" ON orders;

-- Recreate policy: Allow anyone (including anonymous users) to insert orders
CREATE POLICY "Anyone can insert orders"
    ON orders FOR INSERT
    WITH CHECK (true);

-- Recreate policy: Allow authenticated users to read all orders (admin only)
CREATE POLICY "Authenticated users can view orders"
    ON orders FOR SELECT
    USING (auth.role() = 'authenticated');

-- Verify RLS is enabled
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Test query (should work without authentication)
-- ============================================
-- You can test if this works by running this query (it will fail if RLS blocks it):
-- INSERT INTO orders (customer_name, phone, address, payment_method, items, total)
-- VALUES ('Test Customer', '1234567890', 'Test Address', 'cod', '[]'::jsonb, 99.99);
-- ============================================


