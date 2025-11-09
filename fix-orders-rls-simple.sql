-- ============================================
-- SIMPLE FIX - Run this in Supabase SQL Editor
-- ============================================

-- Method 1: Drop and recreate policies (most reliable)
DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;
DROP POLICY IF EXISTS "Allow public order inserts" ON orders;
DROP POLICY IF EXISTS "Authenticated users can view orders" ON orders;
DROP POLICY IF EXISTS "Allow authenticated order reads" ON orders;

-- Create INSERT policy with explicit public role
CREATE POLICY "public_insert_orders"
    ON orders
    FOR INSERT
    TO public
    WITH CHECK (true);

-- Create SELECT policy for authenticated users
CREATE POLICY "authenticated_select_orders"
    ON orders
    FOR SELECT
    TO authenticated
    USING (true);

-- ============================================
-- ALTERNATIVE: If above doesn't work, try this
-- ============================================
-- Temporarily disable RLS, then recreate:

-- ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Then create policies again

-- ============================================
-- VERIFY: Check your policies
-- ============================================
-- SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
-- FROM pg_policies 
-- WHERE tablename = 'orders';


