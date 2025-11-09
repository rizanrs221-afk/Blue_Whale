# Blue Whale — Phones | E-commerce Website

A full-featured e-commerce website for mobile phones with Supabase backend integration, admin panel, and modern UI.

## Features

- 🛍️ **Product Catalog**: Browse products with search and category filtering
- 🛒 **Shopping Cart**: Add, remove, and manage items in your cart
- 💳 **Multiple Payment Methods**: Cash on Delivery, Bank Transfer, and QR Code payment
- 👤 **Admin Panel**: Hidden by default, accessible via authentication
- 🔐 **Supabase Authentication**: Secure admin login/logout
- 📱 **Fully Responsive**: Works perfectly on desktop, tablet, and mobile
- 🎨 **Modern Design**: Gold + Black theme with smooth animations

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Supabase (PostgreSQL, Authentication, Storage)
- **Deployment**: Static files (can be hosted on Vercel, Netlify, GitHub Pages, etc.)

## Setup Instructions

### 1. Create Supabase Project

1. Go to [Supabase](https://supabase.com) and create a new project
2. Wait for your project to be fully initialized
3. Note down your **Project URL** and **anon/public key** from Settings > API

### 2. Set Up Database

1. Open your Supabase project dashboard
2. Go to **SQL Editor**
3. Copy and paste the contents of `supabase-setup.sql`
4. Run the SQL script to create tables, policies, and indexes

### 3. Create Storage Bucket

1. Go to **Storage** in your Supabase dashboard
2. Click **Create Bucket**
3. Name it: `product-images`
4. Make it **Public** (for public image access)
5. After creating the bucket, run the storage policies from `supabase-setup.sql` (lines under section 8)

### 4. Configure Supabase Connection

1. Open `supabase-config.js`
2. Replace `YOUR_SUPABASE_URL` with your project URL
3. Replace `YOUR_SUPABASE_ANON_KEY` with your anon/public key

```javascript
const SUPABASE_URL = 'https://xxxxxxxxxxxxx.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

### 5. Create Admin User

1. Go to **Authentication** in your Supabase dashboard
2. Click **Users** > **Add User** (or use the Auth UI)
3. Create a user with email and password
4. Note: This user will be able to access the admin panel

Alternatively, you can create users via the Supabase Auth UI or API.

### 6. Run the Application

1. Open `index.html` in a web browser
2. Or use a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

3. Navigate to `http://localhost:8000`

## Project Structure

```
E-commerce/
│
├── index.html              # Main HTML file
├── styles.css              # All styles (gold + black theme)
├── script.js               # Main JavaScript logic
├── supabase-config.js      # Supabase configuration
├── supabase-setup.sql      # Database setup SQL
└── README.md               # This file
```

## Features Overview

### Customer Features
- Browse products with images, prices, and descriptions
- Search products by name or description
- Filter by category (Smartphones, Accessories, Premium)
- Add products to cart
- View cart with quantity management
- Checkout with customer details
- Multiple payment methods:
  - **Cash on Delivery**: Pay when product is delivered
  - **Bank Transfer**: Transfer to provided bank account
  - **QR Code Payment**: Scan QR code for mobile payment

### Admin Features
- Secure login/logout with Supabase Auth
- Add new products with images, prices, stock, etc.
- Edit existing products
- Delete products
- View all orders with customer details
- Manage product inventory

## Database Schema

### Products Table
- `id` (UUID): Primary key
- `name` (TEXT): Product name
- `price` (NUMERIC): Product price
- `discount` (NUMERIC): Discount percentage (0-100)
- `stock` (INTEGER): Available stock quantity
- `category` (TEXT): Product category
- `images` (TEXT[]): Array of image URLs
- `description` (TEXT): Product description
- `created_at` (TIMESTAMP): Creation timestamp
- `updated_at` (TIMESTAMP): Last update timestamp

### Orders Table
- `id` (UUID): Primary key
- `customer_name` (TEXT): Customer name
- `phone` (TEXT): Customer phone number
- `address` (TEXT): Delivery address
- `payment_method` (TEXT): Payment method (cod/bank/qr)
- `items` (JSONB): Order items as JSON
- `total` (NUMERIC): Order total amount
- `created_at` (TIMESTAMP): Order timestamp

## Security (RLS Policies)

- **Products**: Public read access, authenticated write access
- **Orders**: Public insert (anyone can place orders), authenticated read (admin only)
- **Storage**: Public read, authenticated write for product images

## Customization

### Adding Product Images

You can add product images in two ways:

1. **External URLs**: Use image URLs from external sources
2. **Supabase Storage**: Upload images to the `product-images` bucket and use the public URL

Example Supabase Storage URL format:
```
https://[project-ref].supabase.co/storage/v1/object/public/product-images/image.jpg
```

### Modifying Payment Methods

Edit the payment method options in `index.html` (checkout form) and update the SQL CHECK constraint in `supabase-setup.sql` if needed.

### Styling

All styles are in `styles.css`. The color scheme uses CSS variables:
- `--gold`: Main gold color (#D4AF37)
- `--black`: Main black color (#000000)
- Modify these variables to change the theme

## Troubleshooting

### Admin panel not showing
- Make sure you're logged in with a Supabase authenticated user
- Check browser console for errors
- Verify Supabase configuration in `supabase-config.js`

### Products not loading
- Verify Supabase URL and key are correct
- Check browser console for errors
- Ensure RLS policies are set up correctly
- Verify products table exists and has data

### Images not displaying
- Check image URLs are valid and accessible
- For Supabase Storage, ensure bucket is public
- Verify storage policies are set correctly

### Orders not saving
- Check browser console for errors
- Verify RLS policies allow INSERT on orders table
- Ensure orders table exists

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is open source and available for personal and commercial use.

## Support

For issues related to:
- **Supabase**: Check [Supabase Documentation](https://supabase.com/docs)
- **Application**: Review the code comments in `script.js`

---

Built with ❤️ for Blue Whale — Phones


