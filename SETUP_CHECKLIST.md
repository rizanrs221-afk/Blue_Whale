# Quick Setup Checklist

Follow these steps to get your Blue Whale Phones e-commerce site running:

## ✅ Step 1: Supabase Project Setup (5 minutes)

1. Go to https://supabase.com and sign up/login
2. Click "New Project"
3. Fill in project details:
   - **Name**: Blue Whale Phones (or your choice)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to your users
4. Wait for project to initialize (~2 minutes)

## ✅ Step 2: Get Your Credentials

1. In Supabase Dashboard, go to **Settings** → **API**
2. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (long string starting with `eyJ...`)

## ✅ Step 3: Configure Your App

1. Open `supabase-config.js`
2. Replace `YOUR_SUPABASE_URL` with your Project URL
3. Replace `YOUR_SUPABASE_ANON_KEY` with your anon key

```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

## ✅ Step 4: Set Up Database

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **New Query**
3. Open `supabase-setup.sql` and copy ALL contents
4. Paste into SQL Editor
5. Click **Run** (or press Ctrl+Enter)
6. Verify success message

## ✅ Step 5: Create Storage Bucket

1. In Supabase Dashboard, go to **Storage**
2. Click **Create Bucket**
3. Name: `product-images`
4. **IMPORTANT**: Check "Public bucket"
5. Click **Create Bucket**
6. Go back to **SQL Editor** and run the storage policies from `supabase-setup.sql` (section 8)

## ✅ Step 6: Create Admin User

**Option A: Via Dashboard**
1. Go to **Authentication** → **Users**
2. Click **Add User** → **Create new user**
3. Enter email and password
4. Save the credentials (you'll use these to login to admin panel)

**Option B: Via Auth UI (Recommended)**
1. The website will have a sign-up flow if you enable it
2. Or use Supabase Dashboard → Authentication → Policies to allow sign-ups

## ✅ Step 7: Test Your Setup

1. Open `index.html` in a web browser
2. You should see:
   - Product grid (empty initially)
   - Search bar
   - Cart button
   - Admin Login button

3. Test Admin Login:
   - Click "Admin Login"
   - Enter your admin email and password
   - Admin panel should appear below

4. Add a Test Product:
   - In admin panel, fill the form:
     - Name: Test Phone
     - Category: smartphone
     - Price: 299.99
     - Stock: 10
     - Description: This is a test product
     - Images: https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500
   - Click "Add Product"
   - Product should appear in the main grid!

5. Test Shopping Cart:
   - Click "Add to Cart" on a product
   - Click cart icon
   - Verify item appears

6. Test Checkout:
   - Click "Checkout" in cart
   - Fill in customer details
   - Select payment method
   - Verify payment details show correctly
   - Place order
   - Check admin panel → Orders section for the order

## ✅ Step 8: Deploy (Optional)

Your site is ready to deploy to:
- **Vercel**: Drag and drop the folder
- **Netlify**: Drag and drop the folder
- **GitHub Pages**: Push to repo and enable Pages
- **Any static hosting**: Upload all files

## 🔧 Troubleshooting

### "Cannot read property 'from' of undefined"
- Check `supabase-config.js` has correct URL and key
- Make sure Supabase client library is loaded (check browser console)

### "Admin panel not showing"
- Make sure you're logged in
- Check browser console for errors
- Verify RLS policies allow authenticated read

### "Products not loading"
- Check Supabase URL and key are correct
- Verify products table exists (SQL Editor → check tables)
- Check RLS policies in Supabase Dashboard

### "Images not displaying"
- Verify image URLs are accessible
- For Supabase Storage, ensure bucket is public
- Check storage policies are set

---

🎉 **You're all set!** Your e-commerce site is ready to use.

Need help? Check the full README.md for detailed documentation.


