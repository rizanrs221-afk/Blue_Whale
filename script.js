
// Global state
let uploadedImageUrls = []; // Track uploaded images for new products
let currentProductViewIndex = 0; // Current image index in product view modal

let products = [];
let cart = [];
let currentUser = null;
let filteredProducts = [];
let editingProductId = null; // Track which product is being edited

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const cartBtn = document.getElementById('cartBtn');
const closeCart = document.getElementById('closeCart');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckout = document.getElementById('closeCheckout');
const checkoutForm = document.getElementById('checkoutForm');
const paymentMethod = document.getElementById('paymentMethod');
const paymentDetails = document.getElementById('paymentDetails');
const bankDetails = document.getElementById('bankDetails');
const qrCodeDetails = document.getElementById('qrCodeDetails');
const codDetails = document.getElementById('codDetails');
const adminPanel = document.getElementById('adminPanel');
const adminLoginBtn = document.getElementById('adminLoginBtn');
const adminLogoutBtn = document.getElementById('adminLogoutBtn');
const adminLoginModal = document.getElementById('adminLoginModal');
const adminLoginForm = document.getElementById('adminLoginForm');
const adminLoginError = document.getElementById('adminLoginError');
const aboutBtn = document.getElementById('aboutBtn');
const contactBtn = document.getElementById('contactBtn');
const loadingSpinner = document.getElementById('loadingSpinner');
const logoLogin = document.getElementById('logoLogin');
const showProductsBtn = document.getElementById('showProductsBtn');
const showProductsHeaderBtn = document.getElementById('showProductsHeaderBtn');
const adminLogoutBtnInternal = document.getElementById('adminLogoutBtnInternal');
const ordersModal = document.getElementById('ordersModal');
const closeOrdersModal = document.getElementById('closeOrdersModal');
const viewOrdersBtn = document.getElementById('viewOrdersBtn');
const bottomNav = document.getElementById('bottomNav');
const bnHome = document.getElementById('bnHome');
const bnAbout = document.getElementById('bnAbout');
const bnContact = document.getElementById('bnContact');
const bnCart = document.getElementById('bnCart');
const addCategoryForm = document.getElementById('addCategoryForm');
const newCategoryName = document.getElementById('newCategoryName');
const productViewModal = document.getElementById('productViewModal');
const productViewContent = document.getElementById('productViewContent');
const closeProductView = document.getElementById('closeProductView');
const imageUpload = document.getElementById('imageUpload');
const uploadedImagesPreview = document.getElementById('uploadedImagesPreview');
const uploadStatus = document.getElementById('uploadStatus');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    initScrollHandler(); // Initialize scroll handler for header/search bar
    loadCartFromLocalStorage(); // Keep cart in localStorage for now, will migrate to Supabase later
    checkAuthState();
    loadCategories();
    loadProducts(); // Will load from Supabase
    
// Check if admin panel should be visible (based on auth state)
    updateAdminPanelVisibility();
});

// Scroll handler for hiding/showing header and search bar
let lastScrollTop = 0;
let isScrolling = false;

function initScrollHandler() {
    const navbar = document.querySelector('.navbar');
    const searchSection = document.querySelector('.search-filter-section');
    
    if (!navbar || !searchSection) return;
    
    window.addEventListener('scroll', () => {
        if (isScrolling) return; // Throttle scroll events
        
        isScrolling = true;
        requestAnimationFrame(() => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            // Show header and search bar when at the top
            if (scrollTop <= 10) {
                navbar.classList.remove('hidden-on-scroll');
                searchSection.classList.remove('hidden-on-scroll');
            }
            // Hide when scrolling up (and not at top)
            else if (scrollTop < lastScrollTop) {
                navbar.classList.add('hidden-on-scroll');
                searchSection.classList.add('hidden-on-scroll');
            }
            // Show when scrolling down
            else if (scrollTop > lastScrollTop) {
                navbar.classList.remove('hidden-on-scroll');
                searchSection.classList.remove('hidden-on-scroll');
            }
            
            lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
            isScrolling = false;
        });
    }, { passive: true });
}

// Event Listeners
function initEventListeners() {
    // Cart (with null checks)
    if (cartBtn) cartBtn.addEventListener('click', toggleCart);
    if (closeCart) closeCart.addEventListener('click', toggleCart);
    if (cartOverlay) cartOverlay.addEventListener('click', toggleCart);
    if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
        toggleCart();
        showCheckoutModal();
    });

    // Search and Filter (with null checks)
    if (searchInput) searchInput.addEventListener('input', filterProducts);
    if (categoryFilter) categoryFilter.addEventListener('change', filterProducts);

    // Checkout (with null checks)
    if (closeCheckout) closeCheckout.addEventListener('click', hideCheckoutModal);
    if (checkoutForm) checkoutForm.addEventListener('submit', handleCheckout);
    if (paymentMethod) paymentMethod.addEventListener('change', handlePaymentMethodChange);

    // Admin (with null checks - adminLoginBtn may not exist if removed from header)
    if (adminLoginBtn) {
        adminLoginBtn.addEventListener('click', () => {
            if (adminLoginModal) adminLoginModal.classList.add('active');
        });
    }
    if (adminLogoutBtn) adminLogoutBtn.addEventListener('click', handleLogout);
    if (adminLoginForm) adminLoginForm.addEventListener('submit', handleAdminLogin);
    
    // Close modal on X click
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            if (e.target.classList.contains('close')) {
                const modal = e.target.closest('.modal');
                if (modal) {
                    modal.classList.remove('active');
                }
            }
        });
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });

    // Logo acts as admin login trigger (uses existing modal)
    if (logoLogin) {
        logoLogin.style.cursor = 'pointer';
        logoLogin.addEventListener('click', () => {
            if (adminLoginModal) adminLoginModal.classList.add('active');
        });
    }

    // Show Products (reset filters and show all)
    const resetAndShow = () => {
        if (searchInput) searchInput.value = '';
        if (categoryFilter) categoryFilter.value = '';
        filterProducts();
        const grid = document.querySelector('.products-grid');
        if (grid) window.scrollTo({ top: grid.offsetTop - 80, behavior: 'smooth' });
    };
    if (showProductsBtn) showProductsBtn.addEventListener('click', resetAndShow);
    if (showProductsHeaderBtn) showProductsHeaderBtn.addEventListener('click', resetAndShow);

    // Logout button inside admin panel (hooks existing logout)
    if (adminLogoutBtnInternal) {
        adminLogoutBtnInternal.addEventListener('click', handleLogout);
    }

    // About and Contact buttons (show/hide sections only) - with null checks
    if (aboutBtn) aboutBtn.addEventListener('click', () => {
        const a = document.getElementById('aboutSection');
        const c = document.getElementById('contactSection');
        if (a && c) {
            a.style.display = 'block';
            c.style.display = 'none';
            a.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
    if (contactBtn) contactBtn.addEventListener('click', () => {
        const a = document.getElementById('aboutSection');
        const c = document.getElementById('contactSection');
        if (a && c) {
            a.style.display = 'none';
            c.style.display = 'block';
            c.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });

    // Close buttons for sections & outside click to hide
    const closeAbout = document.getElementById('closeAbout');
    const closeContact = document.getElementById('closeContact');
    if (closeAbout) closeAbout.addEventListener('click', () => document.getElementById('aboutSection').style.display = 'none');
    if (closeContact) closeContact.addEventListener('click', () => document.getElementById('contactSection').style.display = 'none');
    document.addEventListener('click', (e) => {
        const a = document.getElementById('aboutSection');
        const c = document.getElementById('contactSection');
        if (!a || !c) return;
        const clickedInside = a.contains(e.target) || c.contains(e.target) || e.target === aboutBtn || e.target === contactBtn;
        if (!clickedInside) {
            a.style.display = 'none';
            c.style.display = 'none';
        }
    });

    // Product View Modal (with null checks)
    if (closeProductView) closeProductView.addEventListener('click', hideProductViewModal);
    window.addEventListener('click', (e) => {
        if (productViewModal && e.target === productViewModal) {
            hideProductViewModal();
        }
    });

    // Image Upload Handler (NEW FEATURE: Image upload from device)
    if (imageUpload) {
        imageUpload.addEventListener('change', handleImageUpload);
    }

    // Orders modal open/close (with null checks)
    if (viewOrdersBtn && ordersModal) {
        viewOrdersBtn.addEventListener('click', async () => {
            ordersModal.classList.add('active');
            const orders = await loadOrders();
            renderAdminOrders(orders);
        });
    }
    if (closeOrdersModal && ordersModal) {
        closeOrdersModal.addEventListener('click', () => ordersModal.classList.remove('active'));
    }

    // Bottom navigation actions (with null checks)
    if (bnHome) bnHome.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    if (bnAbout && aboutBtn) bnAbout.addEventListener('click', () => aboutBtn.click());
    if (bnContact && contactBtn) bnContact.addEventListener('click', () => contactBtn.click());
    if (bnCart) bnCart.addEventListener('click', () => toggleCart());

    // Manual Categories form (with null checks)
    if (addCategoryForm && newCategoryName) {
        addCategoryForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = newCategoryName.value.trim();
            if (!name) return;
            try {
                const { error } = await window.supabaseClient.from('categories').insert([{ name }]);
                if (error) throw error;
                newCategoryName.value = '';
                await loadCategories();
                alert('Category added');
            } catch (err) {
                console.error('Add category error', err);
                alert('Error adding category');
            }
        });
    }
}

// ============= SUPABASE AUTHENTICATION =============
// Check authentication state on page load
async function checkAuthState() {
    try {
        // Check for existing session
        const { data: { session }, error } = await window.supabaseClient.auth.getSession();
        if (error) throw error;

        if (session) {
            currentUser = session.user;
            updateAuthUI(true);
        } else {
            updateAuthUI(false);
        }
    } catch (error) {
        console.error('Error checking auth state:', error);
        updateAuthUI(false);
    }

    // Listen for auth state changes
    window.supabaseClient.auth.onAuthStateChange((event, session) => {
        if (session) {
            currentUser = session.user;
            updateAuthUI(true);
        } else {
            currentUser = null;
            updateAuthUI(false);
        }
        updateAdminPanelVisibility();
    });
}

// Handle admin login
async function handleAdminLogin(e) {
    e.preventDefault();
    adminLoginError.textContent = '';

    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;

    showLoading(true);

    try {
        // Sign in with Supabase Auth
        const { data, error } = await window.supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) throw error;

        currentUser = data.user;
        updateAuthUI(true);
        adminLoginModal.classList.remove('active');
        adminLoginForm.reset();
    } catch (error) {
        adminLoginError.textContent = error.message || 'Login failed. Please try again.';
        console.error('Login error:', error);
    } finally {
        showLoading(false);
    }
}

// Handle logout
async function handleLogout() {
    showLoading(true);
    try {
        const { error } = await window.supabaseClient.auth.signOut();
        if (error) throw error;

        currentUser = null;
        updateAuthUI(false);
    } catch (error) {
        console.error('Logout error:', error);
        alert('Error logging out. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Update authentication UI (with null checks)
function updateAuthUI(isAuthenticated) {
    if (isAuthenticated) {
        // adminLoginBtn may not exist if removed from header
        if (adminLoginBtn) adminLoginBtn.style.display = 'none';
        if (adminLogoutBtn) adminLogoutBtn.style.display = 'block';
    } else {
        // adminLoginBtn may not exist if removed from header
        if (adminLoginBtn) adminLoginBtn.style.display = 'block';
        if (adminLogoutBtn) adminLogoutBtn.style.display = 'none';
    }
}

// Update admin panel visibility (hidden by default, shown only when authenticated)
function updateAdminPanelVisibility() {
    if (!adminPanel) return; // Safety check
    if (currentUser) {
        adminPanel.style.display = 'block';
        loadAdminData();
    } else {
        adminPanel.style.display = 'none';
    }
}

// ============= SUPABASE PRODUCTS =============
// Load products from Supabase (replaces localStorage)
async function loadProducts() {
    showLoading(true);
    try {
        // Fetch products from Supabase
        const { data, error } = await window.supabaseClient
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        products = data || [];
        filteredProducts = products;
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        // Fallback: try to load from localStorage if Supabase fails
        loadProductsFromLocalStorage();
    } finally {
        showLoading(false);
    }
}

// Add product to Supabase (replaces localStorage)
async function addProduct(productData) {
    showLoading(true);
    try {
        // Insert product into Supabase
        const { data, error } = await window.supabaseClient
            .from('products')
            .insert([{
                name: productData.name,
                price: productData.price,
                discount: productData.discount || 0,
                stock: productData.stock,
                category: productData.category,
                images: productData.images,
                description: productData.description
            }])
            .select()
            .single();

        if (error) throw error;

        // Reload products
        await loadProducts();
        
        // Reload admin data if authenticated
        if (currentUser) {
            loadAdminData();
        }

        return data;
    } catch (error) {
        console.error('Error adding product:', error);
        throw error;
    } finally {
        showLoading(false);
    }
}

// Update product in Supabase (replaces localStorage)
async function updateProduct(productId, productData) {
    showLoading(true);
    try {
        // Update product in Supabase
        const { data, error } = await window.supabaseClient
            .from('products')
            .update({
                name: productData.name,
                price: productData.price,
                discount: productData.discount || 0,
                stock: productData.stock,
                category: productData.category,
                images: productData.images,
                description: productData.description
            })
            .eq('id', productId)
            .select()
            .single();

        if (error) throw error;

        // Reload products
        await loadProducts();
        loadAdminData();

        return data;
    } catch (error) {
        console.error('Error updating product:', error);
        throw error;
    } finally {
        showLoading(false);
    }
}

// Delete product from Supabase (replaces localStorage)
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    showLoading(true);
    try {
        // Delete product from Supabase
        const { error } = await window.supabaseClient
            .from('products')
            .delete()
            .eq('id', productId);

        if (error) throw error;

        // Reload products
        await loadProducts();
        loadAdminData();
    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error deleting product. Please try again.');
    } finally {
        showLoading(false);
    }
}

// ============= SUPABASE ORDERS =============
// Save order to Supabase (replaces localStorage)
async function saveOrder(orderData) {
    showLoading(true);
    try {
        // Generate consistent Order ID (format: "BW-" + timestamp)
        const orderId = "BW-" + Date.now();
        
        // Insert order into Supabase with consistent order_id
        const { data, error } = await window.supabaseClient
            .from('orders')
            .insert([{
                order_id: orderId, // Use consistent order_id for display
                customer_name: orderData.customer_name,
                phone: orderData.phone,
                address: orderData.address,
                payment_method: orderData.payment_method,
                items: orderData.items,
                total: orderData.total
            }])
            .select()
            .single();

        if (error) throw error;

        // NEW FEATURE: Automatic stock update when order is placed
        await updateStockAfterOrder(orderData.items);

        // Return data with order_id for consistent display
        return { ...data, order_id: orderId };
    } catch (error) {
        console.error('Error saving order:', error);
        throw error;
    } finally {
        showLoading(false);
    }
}

// NEW FEATURE: Automatically update stock quantities when order is placed
async function updateStockAfterOrder(orderItems) {
    try {
        // Process each item in the order
        for (const item of orderItems) {
            // Get current product to check stock
            const { data: product, error: fetchError } = await window.supabaseClient
                .from('products')
                .select('stock')
                .eq('id', item.id)
                .single();

            if (fetchError) {
                console.error(`Error fetching product ${item.id}:`, fetchError);
                continue;
            }

            // Calculate new stock (current stock - ordered quantity)
            const newStock = Math.max(0, product.stock - item.quantity);

            // Update product stock in Supabase
            const { error: updateError } = await window.supabaseClient
                .from('products')
                .update({ stock: newStock })
                .eq('id', item.id);

            if (updateError) {
                console.error(`Error updating stock for product ${item.id}:`, updateError);
            } else {
                console.log(`Stock updated for product ${item.id}: ${product.stock} -> ${newStock}`);
            }
        }

        // Reload products to reflect updated stock
        await loadProducts();
    } catch (error) {
        console.error('Error updating stock after order:', error);
        // Don't throw - allow order to complete even if stock update fails
    }
}

// Load orders from Supabase for admin (replaces localStorage)
async function loadOrders() {
    try {
        // Fetch orders from Supabase
        const { data, error } = await window.supabaseClient
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error('Error loading orders:', error);
        return [];
    }
}

// ============= PRODUCT DISPLAY =============
function renderProducts() {
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = '';
        document.getElementById('emptyState').style.display = 'block';
        return;
    }

    document.getElementById('emptyState').style.display = 'none';
    productsGrid.innerHTML = filteredProducts.map(product => {
        const discountedPrice = product.price * (1 - (product.discount / 100));
        const hasDiscount = product.discount > 0;
        const inStock = product.stock > 0;

        return `
            <div class="product-card">
                ${!inStock ? '<div class="badge-out">OUT OF STOCK</div>' : ''}
                ${hasDiscount ? '<div class="badge-discount">-' + product.discount + '%</div>' : ''}
                <img src="${product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/300?text=No+Image'}" 
                     alt="${product.name}" 
                     class="product-image"
                     onerror="this.src='https://via.placeholder.com/300?text=No+Image'">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <div class="product-price">
                        <span class="price-current">LKR ${discountedPrice.toFixed(2)}</span>
                        ${hasDiscount ? `<span class="price-original">LKR ${product.price.toFixed(2)}</span>` : ''}
                    </div>
                    <p class="product-stock ${inStock ? 'stock-available' : 'stock-low'}">
                        ${inStock ? `In Stock (${product.stock})` : 'Out of Stock'}
                    </p>
                    <button class="add-to-cart-btn" 
                            onclick="addToCart('${product.id}')"
                            ${!inStock ? 'disabled' : ''}>
                        ${inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                    <!-- NEW FEATURE: View Product button -->
                    <button class="view-product-btn" onclick="viewProduct('${product.id}')" ${!inStock ? 'disabled' : ''}>
                        👁️ View Details
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;

    filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                            (product.description && product.description.toLowerCase().includes(searchTerm));
        const matchesCategory = !category || product.category === category;
        return matchesSearch && matchesCategory;
    });

    renderProducts();
}

// ============= CART FUNCTIONALITY =============
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        if (existingItem.quantity >= product.stock) {
            alert('Cannot add more items. Stock limit reached.');
            return;
        }
        existingItem.quantity++;
    } else {
        if (product.stock <= 0) {
            alert('This product is out of stock.');
            return;
        }
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price * (1 - (product.discount / 100)),
            image: product.images && product.images.length > 0 ? product.images[0] : '',
            quantity: 1,
            stock: product.stock
        });
    }

    updateCartUI();
    saveCartToLocalStorage(); // Keep cart in localStorage for user session
}

// NEW FEATURE: Add to cart with specific quantity (used by Product View)
function addToCartWithQuantity(productId, quantity) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const qty = Math.min(quantity, product.stock);
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        const newQty = Math.min(existingItem.quantity + qty, product.stock);
        existingItem.quantity = newQty;
    } else {
        if (product.stock <= 0) return;
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price * (1 - (product.discount / 100)),
            image: product.images && product.images.length > 0 ? product.images[0] : '',
            quantity: qty,
            stock: product.stock
        });
    }
    updateCartUI();
    saveCartToLocalStorage();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    saveCartToLocalStorage();
}

function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    const newQuantity = item.quantity + change;
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }
    if (newQuantity > item.stock) {
        alert('Cannot add more items. Stock limit reached.');
        return;
    }

    item.quantity = newQuantity;
    updateCartUI();
    saveCartToLocalStorage();
}

function updateCartUI() {
    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toFixed(2);

    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: var(--gray);">Your cart is empty</p>';
        return;
    }

    cartItems.innerHTML = cart.map(item => {
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">LKR ${item.price.toFixed(2)} each</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                        <span class="quantity-value">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                        <button class="remove-item-btn" onclick="removeFromCart('${item.id}')">Remove</button>
                    </div>
                </div>
                <div style="align-self:center; font-weight:600; color:var(--gold);">LKR ${(item.price * item.quantity).toFixed(2)}</div>
            </div>
        `;
    }).join('');
}

function toggleCart() {
    cartSidebar.classList.toggle('active');
    cartOverlay.classList.toggle('active');
}

function loadCartFromLocalStorage() {
    const savedCart = localStorage.getItem('blueWhaleCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
}

function saveCartToLocalStorage() {
    localStorage.setItem('blueWhaleCart', JSON.stringify(cart));
}

// ============= CHECKOUT =============
function showCheckoutModal() {
    if (cart.length === 0) {
        alert('Your cart is empty.');
        return;
    }

    // Update order summary
    const orderSummaryItems = document.getElementById('orderSummaryItems');
    orderSummaryItems.innerHTML = cart.map(item => {
        return `
            <div class="order-summary-item">
                <span>${item.name} x${item.quantity}</span>
                <span>LKR ${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    }).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('orderTotal').textContent = total.toFixed(2);

    checkoutModal.classList.add('active');
}

function hideCheckoutModal() {
    checkoutModal.classList.remove('active');
    paymentDetails.style.display = 'none';
    bankDetails.style.display = 'none';
    qrCodeDetails.style.display = 'none';
    codDetails.style.display = 'none';
}

function handlePaymentMethodChange() {
    const method = paymentMethod.value;
    paymentDetails.style.display = method ? 'block' : 'none';
    bankDetails.style.display = method === 'bank' ? 'block' : 'none';
    qrCodeDetails.style.display = method === 'qr' ? 'block' : 'none';
    codDetails.style.display = method === 'cod' ? 'block' : 'none';
}

async function handleCheckout(e) {
    e.preventDefault();

    // Prevent double-clicking (disable submit button)
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn && submitBtn.disabled) return; // Already processing
    if (submitBtn) submitBtn.disabled = true;

    const customerName = document.getElementById('customerName').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const customerAddress = document.getElementById('customerAddress').value;
    const paymentMethodValue = paymentMethod.value;

    if (!paymentMethodValue) {
        if (submitBtn) submitBtn.disabled = false;
        alert('Please select a payment method.');
        return;
    }

    showLoading(true);

    try {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Save order to Supabase (replaces localStorage)
        const orderData = {
            customer_name: customerName,
            phone: customerPhone,
            address: customerAddress,
            payment_method: paymentMethodValue,
            items: cart.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            })),
            total: total
        };

        // Save order and get consistent order_id
        const orderResult = await saveOrder(orderData);
        const orderId = orderResult.order_id || orderResult.data?.order_id || "BW-" + Date.now();

        // Clear cart
        cart = [];
        updateCartUI();
        saveCartToLocalStorage();

        // Reload admin orders if authenticated
        if (currentUser) {
            loadAdminData();
        }

        // Show consistent Order ID to user
        alert('Order placed successfully! Order ID: ' + orderId);
        hideCheckoutModal();
        checkoutForm.reset();
    } catch (error) {
        console.error('Checkout error:', error);
        alert('Error placing order. Please try again.');
    } finally {
        showLoading(false);
        // Re-enable submit button
        if (submitBtn) submitBtn.disabled = false;
    }
}

// ============= ADMIN PANEL =============
function loadAdminData() {
    if (!currentUser) return;

    loadProducts().then(() => {
        renderAdminProducts();
    });
    loadOrders().then(orders => {
        renderAdminOrders(orders);
    });
}

function renderAdminProducts() {
    const adminProductsList = document.getElementById('adminProductsList');
    if (!adminProductsList) return;

    if (products.length === 0) {
        adminProductsList.innerHTML = '<p style="color: var(--gray);">No products yet. Add your first product above.</p>';
        return;
    }

    adminProductsList.innerHTML = products.map(product => {
        return `
            <div class="admin-product-item">
                <h4>${product.name}</h4>
                <p><strong>Category:</strong> ${product.category}</p>
                <p><strong>Price:</strong> LKR ${product.price}</p>
                <p><strong>Discount:</strong> ${product.discount}%</p>
                <p><strong>Stock:</strong> ${product.stock}</p>
                <div class="admin-actions">
                    <button class="btn-edit" onclick="editProduct('${product.id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteProduct('${product.id}')">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function renderAdminOrders(orders) {
    const adminOrdersList = document.getElementById('adminOrdersList');
    if (!adminOrdersList) return;

    if (orders.length === 0) {
        adminOrdersList.innerHTML = '<p style="color: var(--gray);">No orders yet.</p>';
        return;
    }

    adminOrdersList.innerHTML = orders.map(order => {
        const orderDate = new Date(order.created_at).toLocaleString();
        const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
        // Use consistent order_id for display (fallback to id if order_id not present)
        const displayOrderId = order.order_id || order.id?.substring(0, 8) || 'N/A';
        
        return `
            <div class="admin-order-item">
                <h4>Order #${displayOrderId}</h4>
                <p><strong>Customer:</strong> ${order.customer_name}</p>
                <p><strong>Phone:</strong> ${order.phone}</p>
                <p><strong>Address:</strong> ${order.address}</p>
                <p><strong>Payment Method:</strong> ${order.payment_method}</p>
                <p><strong>Items:</strong> ${items.map(i => `${i.name} x${i.quantity}`).join(', ')}</p>
                <p><strong>Total:</strong> LKR ${order.total.toFixed(2)}</p>
                <p><strong>Date:</strong> ${orderDate}</p>
            </div>
        `;
    }).join('');
}

// Handle add product form
document.getElementById('addProductForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const discount = parseFloat(document.getElementById('productDiscount').value) || 0;
    const stock = parseInt(document.getElementById('productStock').value);
    const description = document.getElementById('productDescription').value;
    const imagesText = document.getElementById('productImages').value;
    
    // NEW FEATURE: Combine uploaded images and URL images
    const urlImages = imagesText.split('\n').map(url => url.trim()).filter(url => url);
    const allImages = [...uploadedImageUrls, ...urlImages];

    if (allImages.length === 0) {
        alert('Please upload at least one image or provide an image URL.');
        return;
    }

    try {
        if (editingProductId) {
            // Update existing product
            await updateProduct(editingProductId, {
                name,
                category,
                price,
                discount,
                stock,
                description,
                images: allImages
            });
            alert('Product updated successfully!');
            // Reset form and clear uploaded images
            e.target.reset();
            uploadedImageUrls = [];
            updateImagePreview();
            uploadStatus.textContent = '';
            uploadStatus.className = 'upload-status';
            editingProductId = null;
            document.querySelector('#addProductForm button[type="submit"]').textContent = 'Add Product';
            document.getElementById('productFormTitle').textContent = 'Add New Product';
        } else {
            // Add new product
            await addProduct({
                name,
                category,
                price,
                discount,
                stock,
                description,
                images: allImages
            });
            alert('Product added successfully!');
        }

        // Reset form and clear uploaded images
        e.target.reset();
        uploadedImageUrls = [];
        updateImagePreview();
        uploadStatus.textContent = '';
        uploadStatus.className = 'upload-status';
    } catch (error) {
        alert('Error saving product. Please try again.');
        console.error(error);
    }
});

function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Set editing state
    editingProductId = productId;

    // Fill form with product data
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productDiscount').value = product.discount || 0;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productDescription').value = product.description || '';
    
    // Clear uploaded images and show existing images in URL field
    uploadedImageUrls = [];
    updateImagePreview();
    document.getElementById('productImages').value = product.images ? product.images.join('\n') : '';

    // Change submit button text and form title
    document.querySelector('#addProductForm button[type="submit"]').textContent = 'Update Product';
    document.getElementById('productFormTitle').textContent = 'Edit Product';

    // Scroll to form
    document.getElementById('addProductForm').scrollIntoView({ behavior: 'smooth' });
}

// Fallback: Load products from localStorage if Supabase fails
function loadProductsFromLocalStorage() {
    const savedProducts = localStorage.getItem('blueWhaleProducts');
    if (savedProducts) {
        products = JSON.parse(savedProducts);
        filteredProducts = products;
        renderProducts();
    } else {
        products = [];
        filteredProducts = [];
        renderProducts();
    }
}

// Utility Functions
function showLoading(show) {
    if (loadingSpinner) {
        loadingSpinner.style.display = show ? 'flex' : 'none';
    }
}

// NEW FEATURE: Load categories from Supabase and populate UI
async function loadCategories() {
    try {
        const { data, error } = await window.supabaseClient
            .from('categories')
            .select('name')
            .order('name', { ascending: true });
        if (error) throw error;

        const names = (data || []).map(c => c.name);
        // Populate product form select
        const productCategorySelect = document.getElementById('productCategory');
        if (productCategorySelect && names.length) {
            productCategorySelect.innerHTML = names.map(n => `<option value="${n}">${n.charAt(0).toUpperCase()+n.slice(1)}</option>`).join('');
        }
        // Populate filter select (include All)
        if (categoryFilter) {
            categoryFilter.innerHTML = `<option value="">All Categories</option>` + names.map(n => `<option value="${n}">${n.charAt(0).toUpperCase()+n.slice(1)}</option>`).join('');
        }
    } catch (err) {
        console.warn('Categories load failed (fallback to defaults)', err);
    }
}

// ============= NEW FEATURES =============

// NEW FEATURE: Product View Modal - Show full product details with image navigation
function viewProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    currentProductViewIndex = 0; // Reset to first image
    const productImages = product.images && product.images.length > 0 ? product.images : [];
    const discountedPrice = product.price * (1 - (product.discount / 100));
    const hasDiscount = product.discount > 0;
    const inStock = product.stock > 0;

    // Build product view HTML
    let imagesHTML = '';
    if (productImages.length > 0) {
        // Main image with navigation
        imagesHTML = `
            <div class="product-view-images">
                <div style="position: relative;">
                    <img src="${productImages[currentProductViewIndex]}" 
                         alt="${product.name}" 
                         class="product-main-image"
                         id="productMainImage"
                         onerror="this.src='https://via.placeholder.com/500?text=No+Image'">
                    ${productImages.length > 1 ? `
                        <button class="product-image-nav prev" onclick="navigateProductImage(-1, '${productId}')">‹</button>
                        <button class="product-image-nav next" onclick="navigateProductImage(1, '${productId}')">›</button>
                    ` : ''}
                </div>
                ${productImages.length > 1 ? `
                    <div class="product-thumbnails">
                        ${productImages.map((img, index) => `
                            <img src="${img}" 
                                 alt="${product.name} - Image ${index + 1}" 
                                 class="product-thumbnail ${index === currentProductViewIndex ? 'active' : ''}"
                                 onclick="selectProductImage(${index}, '${productId}')"
                                 onerror="this.src='https://via.placeholder.com/80?text=No+Image'">
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    } else {
        imagesHTML = `
            <div class="product-view-images">
                <img src="https://via.placeholder.com/500?text=No+Image" 
                     alt="${product.name}" 
                     class="product-main-image">
            </div>
        `;
    }

    productViewContent.innerHTML = `
        <div class="product-view-content">
            ${imagesHTML}
            <div class="product-view-details">
                <span class="product-view-category">${product.category}</span>
                <h2>${product.name}</h2>
                <div class="product-view-price">
                    <span class="price-current" style="font-size: 1.5rem; color: var(--gold); font-weight: bold;">
                        LKR ${discountedPrice.toFixed(2)}
                    </span>
                    ${hasDiscount ? `<span class=\"price-original\">LKR ${product.price.toFixed(2)}</span>` : ''}
                    ${hasDiscount ? `<span class="discount-badge">-${product.discount}%</span>` : ''}
                </div>
                <p class="product-stock ${inStock ? 'stock-available' : 'stock-low'}" style="font-size: 1.1rem;">
                    ${inStock ? `✓ In Stock (${product.stock} available)` : '✗ Out of Stock'}
                </p>
                <div class="form-group">
                    <label>Quantity</label>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <button type="button" class="quantity-btn" onclick="document.getElementById('pvQuantity').stepDown()">-</button>
                        <input type="number" id="pvQuantity" min="1" max="${Math.max(1, product.stock)}" value="1" style="width:80px; text-align:center;">
                        <button type="button" class="quantity-btn" onclick="document.getElementById('pvQuantity').stepUp()">+</button>
                    </div>
                </div>
                <div class="product-view-description">
                    <h3 style="color: var(--gold); margin-bottom: 10px;">Description</h3>
                    <p>${product.description || 'No description available for this product.'}</p>
                </div>
                <div style="margin-top: 10px;">
                    <p><strong>Category:</strong> ${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</p>
                </div>
                <div class="product-view-actions">
                    <button class="btn-primary btn-order-now" 
                            onclick="orderNowFromView('${product.id}')"
                            ${!inStock ? 'disabled' : ''}>
                        🛒 Order Now
                    </button>
                    <button class="btn-primary" 
                            onclick="addToCartFromView('${product.id}')"
                            ${!inStock ? 'disabled' : ''}>
                        ➕ Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;

    productViewModal.classList.add('active');
}

// NEW FEATURE: Navigate through product images
function navigateProductImage(direction, productId) {
    const product = products.find(p => p.id === productId);
    if (!product || !product.images || product.images.length === 0) return;

    currentProductViewIndex += direction;
    
    // Wrap around
    if (currentProductViewIndex < 0) {
        currentProductViewIndex = product.images.length - 1;
    } else if (currentProductViewIndex >= product.images.length) {
        currentProductViewIndex = 0;
    }

    // Update main image
    const mainImage = document.getElementById('productMainImage');
    if (mainImage) {
        mainImage.src = product.images[currentProductViewIndex];
    }

    // Update active thumbnail
    document.querySelectorAll('.product-thumbnail').forEach((thumb, index) => {
        if (index === currentProductViewIndex) {
            thumb.classList.add('active');
        } else {
            thumb.classList.remove('active');
        }
    });
}

// NEW FEATURE: Select product image from thumbnail
function selectProductImage(index, productId) {
    const product = products.find(p => p.id === productId);
    if (!product || !product.images || index < 0 || index >= product.images.length) return;

    currentProductViewIndex = index;

    // Update main image
    const mainImage = document.getElementById('productMainImage');
    if (mainImage) {
        mainImage.src = product.images[index];
    }

    // Update active thumbnail
    document.querySelectorAll('.product-thumbnail').forEach((thumb, i) => {
        if (i === index) {
            thumb.classList.add('active');
        } else {
            thumb.classList.remove('active');
        }
    });
}

// NEW FEATURE: Order Now from product view
function orderNowFromView(productId) {
    hideProductViewModal();
    const qty = Math.max(1, parseInt((document.getElementById('pvQuantity')||{value:1}).value, 10) || 1);
    addToCartWithQuantity(productId, qty);
    toggleCart();
    showCheckoutModal();
}

// NEW FEATURE: Add to Cart from product view
function addToCartFromView(productId) {
    const qty = Math.max(1, parseInt((document.getElementById('pvQuantity')||{value:1}).value, 10) || 1);
    addToCartWithQuantity(productId, qty);
    alert('Product added to cart!');
}

function hideProductViewModal() {
    productViewModal.classList.remove('active');
}

// ============= IMAGE UPLOAD FUNCTIONS =============

// Handle image upload from file input
async function handleImageUpload(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (uploadStatus) {
        uploadStatus.textContent = `Uploading ${files.length} image(s)...`;
        uploadStatus.className = 'upload-status uploading';
    }

    try {
        const uploadPromises = [];
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            // Validate file type
            if (!file.type.startsWith('image/')) {
                if (uploadStatus) {
                    uploadStatus.textContent = `Skipping ${file.name}: Not an image file`;
                    uploadStatus.className = 'upload-status error';
                }
                continue;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                if (uploadStatus) {
                    uploadStatus.textContent = `Skipping ${file.name}: File too large (max 5MB)`;
                    uploadStatus.className = 'upload-status error';
                }
                continue;
            }

            // Upload to Supabase Storage
            uploadPromises.push(uploadImageToSupabase(file));
        }

        const uploadedUrls = await Promise.all(uploadPromises);
        uploadedImageUrls = uploadedImageUrls.concat(uploadedUrls);

        // Update preview
        updateImagePreview();

        if (uploadStatus) {
            uploadStatus.textContent = `Successfully uploaded ${uploadedUrls.length} image(s)!`;
            uploadStatus.className = 'upload-status success';
        }

        // Clear file input
        e.target.value = '';
    } catch (error) {
        console.error('Error uploading images:', error);
        if (uploadStatus) {
            uploadStatus.textContent = 'Error uploading images. Please try again.';
            uploadStatus.className = 'upload-status error';
        }
    }
}

// Upload image to Supabase Storage
async function uploadImageToSupabase(file) {
    try {
        // Generate unique filename
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `products/${fileName}`;

        // Upload file to Supabase Storage
        const { data, error } = await window.supabaseClient.storage
            .from('product-images')
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false
            });

        if (error) throw error;

        // Get public URL
        const { data: { publicUrl } } = window.supabaseClient.storage
            .from('product-images')
            .getPublicUrl(filePath);

        return publicUrl;
    } catch (error) {
        console.error('Error uploading to Supabase:', error);
        throw error;
    }
}

// Update image preview in admin panel
function updateImagePreview() {
    if (!uploadedImagesPreview) return;

    if (uploadedImageUrls.length === 0) {
        uploadedImagesPreview.innerHTML = '';
        return;
    }

    uploadedImagesPreview.innerHTML = uploadedImageUrls.map((url, index) => `
        <div class="uploaded-image-preview">
            <img src="${url}" alt="Uploaded image ${index + 1}">
            <button class="remove-image" onclick="removeUploadedImage(${index})" title="Remove image">×</button>
        </div>
    `).join('');
}

// Remove uploaded image from preview
function removeUploadedImage(index) {
    uploadedImageUrls.splice(index, 1);
    updateImagePreview();
    
    if (uploadedImageUrls.length === 0 && uploadStatus) {
        uploadStatus.textContent = '';
        uploadStatus.className = 'upload-status';
    }
}

// Make functions available globally for onclick handlers
window.removeUploadedImage = removeUploadedImage;
