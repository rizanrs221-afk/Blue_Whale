-- ============================================
-- FINAL FIX - Copy this ENTIRE script and run it
-- ============================================

-- Remove ALL existing policies on orders table
DO $$ 
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE schemaname = 'public' AND tablename = 'orders'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.orders', pol.policyname);
    END LOOP;
END $$;

-- Reset RLS
ALTER TABLE IF EXISTS public.orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.orders ENABLE ROW LEVEL SECURITY;

-- Create INSERT policy - CRITICAL: Use TO public for anonymous access
CREATE POLICY "allow_public_insert_orders"
    ON public.orders
    AS PERMISSIVE
    FOR INSERT
    TO public
    WITH CHECK (true);

-- Create SELECT policy for authenticated admins
CREATE POLICY "allow_authenticated_select_orders"
    ON public.orders
    AS PERMISSIVE
    FOR SELECT
    TO authenticated
    USING (true);

-- Verify policies were created
SELECT policyname, cmd, roles, with_check
FROM pg_policies 
WHERE tablename = 'orders';


