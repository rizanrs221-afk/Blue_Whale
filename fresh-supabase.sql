-- =============================================================
-- Blue Whale — Phones (Fresh Schema & RLS)
-- One-run script to (re)create tables, indexes and policies
-- Compatible with Supabase Postgres (Postgres 14+)
-- =============================================================

-- Extensions (for UUID generation via gen_random_uuid())
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================================
-- DROP OLD OBJECTS (safe to run multiple times)
-- =============================================================
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;

-- =============================================================
-- TABLES
-- =============================================================

-- Products
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    discount NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (discount >= 0 AND discount <= 100),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    category TEXT NOT NULL,
    images TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Orders
CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id VARCHAR(50) UNIQUE NOT NULL, -- Consistent order ID for display (e.g., "BW-1730707823441")
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('cod','bank','qr')),
    items JSONB NOT NULL,
    total NUMERIC(10,2) NOT NULL CHECK (total >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Categories (manual management)
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================
-- TRIGGERS (updated_at on products)
-- =============================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
-- ENABLE RLS
-- =============================================================
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- =============================================================
-- POLICIES
-- =============================================================

-- Products: public can read
DROP POLICY IF EXISTS "products_select_public" ON public.products;
CREATE POLICY "products_select_public"
  ON public.products
  FOR SELECT
  TO public
  USING (true);

-- Products: only authenticated can insert/update/delete
DROP POLICY IF EXISTS "products_insert_auth" ON public.products;
DROP POLICY IF EXISTS "products_update_auth" ON public.products;
DROP POLICY IF EXISTS "products_delete_auth" ON public.products;
CREATE POLICY "products_insert_auth"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
CREATE POLICY "products_update_auth"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);
CREATE POLICY "products_delete_auth"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (true);

-- Orders: anonymous customers can INSERT; only authenticated can SELECT
DROP POLICY IF EXISTS "orders_insert_public" ON public.orders;
DROP POLICY IF EXISTS "orders_select_auth" ON public.orders;
CREATE POLICY "orders_insert_public"
  ON public.orders
  FOR INSERT
  TO public
  WITH CHECK (true);
CREATE POLICY "orders_select_auth"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (true);

-- Categories: public can read; only authenticated can write
DROP POLICY IF EXISTS "categories_select_public" ON public.categories;
DROP POLICY IF EXISTS "categories_insert_auth" ON public.categories;
DROP POLICY IF EXISTS "categories_update_auth" ON public.categories;
DROP POLICY IF EXISTS "categories_delete_auth" ON public.categories;
CREATE POLICY "categories_select_public"
  ON public.categories
  FOR SELECT
  TO public
  USING (true);
CREATE POLICY "categories_insert_auth"
  ON public.categories
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
CREATE POLICY "categories_update_auth"
  ON public.categories
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);
CREATE POLICY "categories_delete_auth"
  ON public.categories
  FOR DELETE
  TO authenticated
  USING (true);

-- =============================================================
-- INDEXES
-- =============================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_payment_method ON public.orders(payment_method);
CREATE INDEX IF NOT EXISTS idx_categories_name ON public.categories(name);

-- =============================================================
-- STORAGE POLICIES (create bucket named: product-images first)
-- Go to Dashboard > Storage > Create bucket > product-images (Public)
-- Then run the policies below.
-- =============================================================

-- Remove old policies if exist
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='product_images_select_public'
  ) THEN EXECUTE 'DROP POLICY product_images_select_public ON storage.objects'; END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='product_images_insert_auth'
  ) THEN EXECUTE 'DROP POLICY product_images_insert_auth ON storage.objects'; END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='product_images_update_auth'
  ) THEN EXECUTE 'DROP POLICY product_images_update_auth ON storage.objects'; END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='product_images_delete_auth'
  ) THEN EXECUTE 'DROP POLICY product_images_delete_auth ON storage.objects'; END IF;
END $$;

-- Public can read images from the bucket
CREATE POLICY product_images_select_public
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'product-images');

-- Only authenticated can upload/update/delete in that bucket
CREATE POLICY product_images_insert_auth
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images');

CREATE POLICY product_images_update_auth
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images');

CREATE POLICY product_images_delete_auth
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images');

-- =============================================================
-- OPTIONAL SEED CATEGORIES (uncomment to add some defaults)
-- INSERT INTO public.categories (name) VALUES ('smartphone'), ('accessory'), ('premium')
-- ON CONFLICT (name) DO NOTHING;
-- =============================================================



