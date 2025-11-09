-- ============================================
-- Blue Whale Phones - Supabase Setup SQL
-- ============================================
-- Run this SQL in your Supabase SQL Editor to set up the database
-- ============================================

-- ============================================
-- 1. CREATE PRODUCTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    discount NUMERIC(5, 2) DEFAULT 0 CHECK (discount >= 0 AND discount <= 100),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    category TEXT NOT NULL,
    images TEXT[] DEFAULT ARRAY[]::TEXT[],
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 2. CREATE ORDERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('cod', 'bank', 'qr')),
    items JSONB NOT NULL,
    total NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 2b. CREATE CATEGORIES TABLE (manual management)
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 3. CREATE UPDATED_AT TRIGGER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 4. CREATE TRIGGER FOR PRODUCTS UPDATED_AT
-- ============================================
CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 5. ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 6. RLS POLICIES FOR PRODUCTS
-- ============================================

-- Allow anyone to read products (public access)
CREATE POLICY "Products are viewable by everyone"
    ON products FOR SELECT
    USING (true);

-- Allow authenticated users to insert products (admin only)
CREATE POLICY "Authenticated users can insert products"
    ON products FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to update products (admin only)
CREATE POLICY "Authenticated users can update products"
    ON products FOR UPDATE
    USING (auth.role() = 'authenticated');

-- Allow authenticated users to delete products (admin only)
CREATE POLICY "Authenticated users can delete products"
    ON products FOR DELETE
    USING (auth.role() = 'authenticated');

-- ============================================
-- 7. RLS POLICIES FOR ORDERS
-- ============================================

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;
DROP POLICY IF EXISTS "Authenticated users can view orders" ON orders;

-- Allow anyone (including anonymous/unauthenticated users) to insert orders
-- This allows customers to checkout without logging in
CREATE POLICY "Anyone can insert orders"
    ON orders FOR INSERT
    WITH CHECK (true);

-- Allow authenticated users to read all orders (admin only)
CREATE POLICY "Authenticated users can view orders"
    ON orders FOR SELECT
    USING (auth.role() = 'authenticated');

-- ============================================
-- 7b. RLS POLICIES FOR CATEGORIES
-- ============================================
-- Anyone can read categories
CREATE POLICY IF NOT EXISTS "Categories are viewable by everyone"
    ON categories FOR SELECT
    USING (true);

-- Only authenticated users can insert/update/delete categories
CREATE POLICY IF NOT EXISTS "Authenticated can insert categories"
    ON categories FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY IF NOT EXISTS "Authenticated can update categories"
    ON categories FOR UPDATE
    USING (auth.role() = 'authenticated');
CREATE POLICY IF NOT EXISTS "Authenticated can delete categories"
    ON categories FOR DELETE
    USING (auth.role() = 'authenticated');

-- ============================================
-- 8. CREATE STORAGE BUCKET FOR PRODUCT IMAGES
-- ============================================
-- Note: Storage buckets need to be created via Supabase Dashboard or API
-- Run this SQL in the Supabase SQL Editor after creating the bucket manually
-- or use the Supabase Dashboard: Storage > Create Bucket > "product-images"

-- Create bucket policy (run after bucket is created via Dashboard)
-- Replace 'product-images' with your actual bucket name if different

-- Policy: Allow public read access to product images
CREATE POLICY "Product images are publicly accessible"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'product-images');

-- Policy: Allow authenticated users to upload product images
CREATE POLICY "Authenticated users can upload product images"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');

-- Policy: Allow authenticated users to update product images
CREATE POLICY "Authenticated users can update product images"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'product-images' AND auth.role() = 'authenticated');

-- Policy: Allow authenticated users to delete product images
CREATE POLICY "Authenticated users can delete product images"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'product-images' AND auth.role() = 'authenticated');

-- ============================================
-- 9. CREATE INDEXES FOR BETTER PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_payment_method ON orders(payment_method);

-- ============================================
-- 10. INSERT SAMPLE DATA (OPTIONAL)
-- ============================================
-- Uncomment the following lines to insert sample products for testing

/*
INSERT INTO products (name, price, discount, stock, category, images, description) VALUES
('iPhone 15 Pro Max', 1199.99, 5, 50, 'smartphone', 
 ARRAY['https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500', 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500'],
 'Latest iPhone with advanced features and stunning design.'),
('Samsung Galaxy S24 Ultra', 999.99, 10, 30, 'smartphone',
 ARRAY['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500'],
 'Premium Android device with exceptional camera and performance.'),
('Premium Phone Case', 29.99, 0, 100, 'accessory',
 ARRAY['https://images.unsplash.com/photo-1556656793-08538906a9f8?w=500'],
 'Durable and stylish phone case for maximum protection.'),
('Wireless Earbuds Pro', 149.99, 15, 75, 'accessory',
 ARRAY['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500'],
 'High-quality wireless earbuds with noise cancellation.'),
('iPhone 14 Plus', 899.99, 8, 40, 'smartphone',
 ARRAY['https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500'],
 'Powerful iPhone with large display and long battery life.');
*/

-- ============================================
-- SETUP COMPLETE
-- ============================================
-- Next steps:
-- 1. Create a storage bucket named "product-images" in Supabase Dashboard (Storage section)
-- 2. Update supabase-config.js with your Supabase URL and anon key
-- 3. Create an admin user via Supabase Auth (Authentication section in Dashboard)
-- 4. Test the application!
-- ============================================
