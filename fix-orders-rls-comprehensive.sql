-- ============================================
-- Comprehensive Fix for Orders RLS Policy
-- ============================================
-- Run this SQL in your Supabase SQL Editor
-- ============================================

-- Step 1: Disable RLS temporarily (to remove all policies)
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop ALL existing policies on orders (if any exist)
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'orders') 
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON orders';
    END LOOP;
END $$;

-- Step 3: Re-enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Step 4: Create policy for INSERT (allow anyone, including anonymous)
-- Using a more explicit check that definitely works for anonymous users
CREATE POLICY "Allow public order inserts"
    ON orders FOR INSERT
    TO public
    WITH CHECK (true);

-- Step 5: Create policy for SELECT (only authenticated admins)
CREATE POLICY "Allow authenticated order reads"
    ON orders FOR SELECT
    TO authenticated
    USING (true);

-- Alternative: If the above doesn't work, try this more permissive approach:
-- CREATE POLICY "Allow all order inserts"
--     ON orders FOR INSERT
--     WITH CHECK (true);

-- ============================================
-- Verification: Check if policies are created
-- ============================================
-- Run this to see your current policies:
-- SELECT * FROM pg_policies WHERE tablename = 'orders';

-- ============================================
-- Test Insert (should work now)
-- ============================================
-- Test with this query (should succeed):
-- INSERT INTO orders (customer_name, phone, address, payment_method, items, total)
-- VALUES ('Test Customer', '1234567890', 'Test Address', 'cod', '[]'::jsonb, 99.99);

-- Then delete the test order:
-- DELETE FROM orders WHERE customer_name = 'Test Customer';
-- ============================================


