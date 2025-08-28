/* ---------- Enhanced Data ---------- */
const products = [
  { 
    id:1, name:"Bluetooth Speaker", price:999, image:"images/btspeaker.jpg", 
    rating:4.5, category:"audio", stock:15, originalPrice:1299,
    description:"Premium wireless speaker with deep bass"
  },
  { 
    id:2, name:"Fast Charger", price:199, image:"images/charger.webp", 
    rating:4.2, category:"accessories", stock:25, originalPrice:299,
    description:"65W fast charging adapter with multiple ports"
  },
  { 
    id:3, name:"USB-C Data Cable", price:99, image:"images/datacable.jpg", 
    rating:4.1, category:"accessories", stock:30, originalPrice:149,
    description:"Durable braided cable with fast data transfer"
  },
  { 
    id:4, name:"Wireless Earbuds", price:999, image:"images/earbuds.webp", 
    rating:4.3, category:"audio", stock:12, originalPrice:1499,
    description:"True wireless earbuds with active noise cancellation"
  },
  { 
    id:5, name:"Smart Watch", price:1599, image:"images/smartwatch.jpg", 
    rating:4.6, category:"wearables", stock:8, originalPrice:1999,
    description:"Advanced fitness tracking with heart rate monitor"
  },
  { 
    id:6, name:"Tripod Stand", price:449, image:"images/tripod.jpg", 
    rating:4.0, category:"accessories", stock:20, originalPrice:599,
    description:"Adjustable tripod for phones and cameras"
  },
];

/* ---------- Enhanced State Management ---------- */
const STORAGE_KEYS = {
  CART: "smartshop_cart_v2",
  THEME: "smartshop_theme",
  WISHLIST: "smartshop_wishlist",
  VIEW_PREFERENCE: "smartshop_view"
};

let cart = loadFromStorage(STORAGE_KEYS.CART, []);
let appliedCoupon = null;
let currentView = loadFromStorage(STORAGE_KEYS.VIEW_PREFERENCE, 'grid');

// Enhanced storage functions
function loadFromStorage(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    showToast('Storage error: Unable to save data', 'error');
  }
}

/* ---------- Enhanced Elements ---------- */
const elements = {
  // Existing elements
  productList: document.getElementById("productList"),
  searchBar: document.getElementById("searchBar"),
  sortSelect: document.getElementById("sortSelect"),
  categoryFilter: document.getElementById("categoryFilter"),
  cartCount: document.getElementById("cartCount"),
  cartItemCount: document.getElementById("cartItemCount"),
  overlay: document.getElementById("overlay"),
  drawer: document.getElementById("cartDrawer"),
  openCartBtn: document.getElementById("openCart"),
  closeCartBtn: document.getElementById("closeCart"),
  itemsEl: document.getElementById("cartItems"),
  subtotalEl: document.getElementById("subtotal"),
  discountEl: document.getElementById("discount"),
  grandEl: document.getElementById("grandTotal"),
  couponInput: document.getElementById("couponInput"),
  applyCoupon: document.getElementById("applyCoupon"),
  couponMsg: document.getElementById("couponMsg"),
  checkoutBtn: document.getElementById("checkoutBtn"),
  clearCartBtn: document.getElementById("clearCart"),
  darkToggle: document.getElementById("darkToggle"),
  
  // New elements
  loader: document.getElementById("loader"),
  toastContainer: document.getElementById("toastContainer"),
  noResults: document.getElementById("noResults"),
  gridView: document.getElementById("gridView"),
  listView: document.getElementById("listView"),
  year: document.getElementById("year")
};

/* ---------- Enhanced Initialization ---------- */
document.addEventListener('DOMContentLoaded', () => {
  showLoader();
  
  setTimeout(() => {
    hideLoader();
    initializeApp();
  }, 1500);
});

function initializeApp() {
  elements.year.textContent = new Date().getFullYear();
  renderProducts(products);
  renderCart();
  restoreTheme();
  restoreViewPreference();
  setupEventListeners();
  
  showToast('Welcome to Smart Shop! 🛒', 'success');
}

function showLoader() {
  elements.loader.classList.remove('hidden');
}

function hideLoader() {
  elements.loader.classList.add('hidden');
}

/* ---------- Toast Notifications ---------- */
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div style="display:flex; align-items:center; gap:8px;">
      <i class="ri-${getToastIcon(type)}-line"></i>
      <span>${message}</span>
    </div>
  `;
  
  elements.toastContainer.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function getToastIcon(type) {
  const icons = {
    success: 'check-circle',
    error: 'error-warning',
    warning: 'alert',
    info: 'information'
  };
  return icons[type] || 'check-circle';
}

/* ---------- Enhanced Product Rendering ---------- */
function productCard(product) {
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  const isLowStock = product.stock <= 5;
  
  return `
    <article class="card" data-id="${product.id}">
      <div style="position:relative;">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        ${discount > 0 ? `<div style="position:absolute;top:8px;left:8px;background:var(--error);color:white;padding:4px 8px;border-radius:4px;font-size:12px;font-weight:600;">${discount}% OFF</div>` : ''}
        ${isLowStock ? `<div style="position:absolute;top:8px;right:8px;background:var(--warning);color:white;padding:4px 8px;border-radius:4px;font-size:12px;font-weight:600;">Low Stock</div>` : ''}
      </div>
      <div class="card-body">
        <h3 class="card-title">${product.name}</h3>
        <p style="color:var(--muted);font-size:14px;margin-bottom:12px;">${product.description}</p>
        <div class="card-meta">
          <div class="rating">
            <span style="color:var(--warning);">⭐</span>
            <span>${product.rating}</span>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;">
            ${product.originalPrice > product.price ? 
              `<span style="text-decoration:line-through;color:var(--muted);font-size:14px;">₹${product.originalPrice}</span>` : ''
            }
            <span class="price">₹${product.price}</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;margin-top:16px;">
          <button class="add-btn" data-add="${product.id}" ${product.stock <= 0 ? 'disabled' : ''}>
            <i class="ri-shopping-cart-line"></i>
            ${product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
        <div style="margin-top:8px;font-size:12px;color:var(--muted);text-align:center;">
          ${product.stock} items available
        </div>
      </div>
    </article>
  `;
}

function renderProducts(productList) {
  if (productList.length === 0) {
    elements.productList.innerHTML = '';
    elements.noResults.style.display = 'block';
    return;
  }
  
  elements.noResults.style.display = 'none';
  elements.productList.innerHTML = productList.map(productCard).join('');
}

/* ---------- Enhanced Search & Filter ---------- */
let searchTimeout;

function setupEventListeners() {
  // Debounced search
  elements.searchBar.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(applyFilters, 300);
  });
  
  elements.sortSelect.addEventListener('change', applyFilters);
  elements.categoryFilter.addEventListener('change', applyFilters);
  
  // View toggle
  elements.gridView.addEventListener('click', () => setView('grid'));
  elements.listView.addEventListener('click', () => setView('list'));
  
  // Cart events
  elements.openCartBtn.addEventListener('click', openDrawer);
  elements.closeCartBtn.addEventListener('click', closeDrawer);
  elements.overlay.addEventListener('click', closeDrawer);
  elements.clearCartBtn.addEventListener('click', clearCart);
  
  // Product actions (delegation)
  elements.productList.addEventListener('click', handleProductAction);
  elements.itemsEl.addEventListener('click', handleCartAction);
  
  // Coupon
  elements.applyCoupon.addEventListener('click', applyCouponCode);
  elements.couponInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') applyCouponCode();
  });
  
  // Checkout
  elements.checkoutBtn.addEventListener('click', processCheckout);
  
  // Theme
  elements.darkToggle.addEventListener('click', toggleTheme);
}

function applyFilters() {
  const searchTerm = elements.searchBar.value.trim().toLowerCase();
  const selectedCategory = elements.categoryFilter.value;
  
  let filtered = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                         product.description.toLowerCase().includes(searchTerm);
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
  
  // Apply sorting
  filtered = applySorting(filtered);
  renderProducts(filtered);
}

function applySorting(productList) {
  const sortValue = elements.sortSelect.value;
  const sorted = [...productList];
  
  switch(sortValue) {
    case 'low':
      return sorted.sort((a, b) => a.price - b.price);
    case 'high':
      return sorted.sort((a, b) => b.price - a.price);
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    default:
      return sorted;
  }
}

/* ---------- View Management ---------- */
function setView(viewType) {
  currentView = viewType;
  saveToStorage(STORAGE_KEYS.VIEW_PREFERENCE, viewType);
  
  elements.gridView.classList.toggle('active', viewType === 'grid');
  elements.listView.classList.toggle('active', viewType === 'list');
  elements.productList.classList.toggle('list-view', viewType === 'list');
}

function restoreViewPreference() {
  setView(currentView);
}

/* ---------- Enhanced Cart Management ---------- */
function handleProductAction(event) {
  const productId = event.target.dataset.add;
  if (!productId) return;
  
  const product = products.find(p => p.id === Number(productId));
  if (product && product.stock > 0) {
    addToCart(product);
  }
}

function addToCart(product) {
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    if (existingItem.qty < product.stock) {
      existingItem.qty += 1;
      showToast(`${product.name} quantity updated!`, 'success');
    } else {
      showToast(`Sorry, only ${product.stock} items available!`, 'warning');
      return;
    }
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1,
      maxStock: product.stock
    });
    showToast(`${product.name} added to cart!`, 'success');
  }
  
  saveToStorage(STORAGE_KEYS.CART, cart);
  renderCart();
  openDrawer();
}

function handleCartAction(event) {
  const increase = event.target.closest('[data-inc]')?.dataset.inc;
  const decrease = event.target.closest('[data-dec]')?.dataset.dec;
  const remove = event.target.closest('[data-remove]')?.dataset.remove;
  
  if (increase) changeQuantity(Number(increase), 1);
  if (decrease) changeQuantity(Number(decrease), -1);
  if (remove) removeFromCart(Number(remove));
}

function changeQuantity(productId, change) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  
  const newQty = item.qty + change;
  
  if (newQty <= 0) {
    removeFromCart(productId);
    return;
  }
  
  if (newQty > item.maxStock) {
    showToast(`Only ${item.maxStock} items available!`, 'warning');
    return;
  }
  
  item.qty = newQty;
  saveToStorage(STORAGE_KEYS.CART, cart);
  renderCart();
}

function removeFromCart(productId) {
  const item = cart.find(i => i.id === productId);
  cart = cart.filter(i => i.id !== productId);
  saveToStorage(STORAGE_KEYS.CART, cart);
  renderCart();
  showToast(`${item?.name || 'Item'} removed from cart`, 'info');
}

function clearCart() {
  if (cart.length === 0) return;
  
  if (confirm('Are you sure you want to clear your cart?')) {
    cart = [];
    appliedCoupon = null;
    saveToStorage(STORAGE_KEYS.CART, cart);
    renderCart();
    showToast('Cart cleared!', 'info');
  }
}

/* ---------- Enhanced Cart Rendering ---------- */
function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  elements.cartCount.textContent = totalItems;
  elements.cartItemCount.textContent = totalItems;
  
  if (cart.length === 0) {
    elements.itemsEl.innerHTML = `
      <div style="text-align:center;padding:40px 20px;color:var(--muted);">
        <i class="ri-shopping-cart-line" style="font-size:48px;margin-bottom:16px;"></i>
        <h3>Your cart is empty</h3>
        <p>Add some products to get started</p>
      </div>
    `;
  } else {
    elements.itemsEl.innerHTML = cart.map(item => `
      <div class="cart-row" data-id="${item.id}">
        <img class="cart-thumb" src="${item.image}" alt="${item.name}">
        <div class="item-details">
          <p class="item-name">${item.name}</p>
          <p class="item-price">₹${item.price} each</p>
          <button class="remove" data-remove="${item.id}">
            <i class="ri-delete-bin-line"></i> Remove
          </button>
        </div>
        <div class="qty">
          <div class="qty-controls">
            <button class="round" data-dec="${item.id}">−</button>
            <span style="min-width:30px;text-align:center;font-weight:600;">${item.qty}</span>
            <button class="round" data-inc="${item.id}">+</button>
          </div>
          <small style="color:var(--muted);">₹${item.price * item.qty}</small>
        </div>
      </div>
    `).join('');
  }
  
  updateCartTotals();
}

/* ---------- Enhanced Coupon System ---------- */
const coupons = {
  'SAVE10': { discount: 0.10, minOrder: 0, description: '10% off' },
  'SAVE20': { discount: 0.20, minOrder: 1000, description: '20% off on orders above ₹1000' },
  'FLAT100': { discount: 100, minOrder: 500, description: '₹100 off on orders above ₹500', isFlat: true },
  'WELCOME15': { discount: 0.15, minOrder: 0, description: '15% off for new customers' }
};

function applyCouponCode() {
  const code = elements.couponInput.value.trim().toUpperCase();
  
  if (!code) {
    showCouponMessage('Please enter a coupon code', 'error');
    return;
  }
  
  const coupon = coupons[code];
  if (!coupon) {
    showCouponMessage('Invalid coupon code', 'error');
    appliedCoupon = null;
    updateCartTotals();
    return;
  }
  
  const subtotal = calculateSubtotal();
  if (subtotal < coupon.minOrder) {
    showCouponMessage(`Minimum order amount: ₹${coupon.minOrder}`, 'error');
    return;
  }
  
  appliedCoupon = { code, ...coupon };
  showCouponMessage(`Coupon applied: ${coupon.description}`, 'success');
  updateCartTotals();
  showToast(`Coupon ${code} applied successfully! 🎉`, 'success');
}

function showCouponMessage(message, type) {
  elements.couponMsg.textContent = message;
  elements.couponMsg.style.color = type === 'error' ? 'var(--error)' : 'var(--success)';
}

function calculateSubtotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

function calculateDiscount(subtotal) {
  if (!appliedCoupon) return 0;
  
  if (appliedCoupon.isFlat) {
    return Math.min(appliedCoupon.discount, subtotal);
  }
  
  return Math.round(subtotal * appliedCoupon.discount);
}

function updateCartTotals() {
  const subtotal = calculateSubtotal();
  const discount = calculateDiscount(subtotal);
  const total = Math.max(0, subtotal - discount);
  
  elements.subtotalEl.textContent = subtotal;
  elements.discountEl.textContent = discount;
  elements.grandEl.textContent = total;
  
  // Show/hide discount row
  const discountRow = elements.discountEl.closest('.row');
  discountRow.style.display = discount > 0 ? 'flex' : 'none';
}

/* ---------- Enhanced Checkout ---------- */
function processCheckout() {
  if (cart.length === 0) {
    showToast('Your cart is empty!', 'warning');
    return;
  }
  
  const subtotal = calculateSubtotal();
  const discount = calculateDiscount(subtotal);
  const total = subtotal - discount;
  
  // Create order summary
  const orderSummary = {
    items: cart.map(item => ({
      name: item.name,
      qty: item.qty,
      price: item.price,
      total: item.price * item.qty
    })),
    subtotal,
    discount,
    coupon: appliedCoupon?.code || null,
    total,
    timestamp: new Date().toISOString()
  };
  
  // Simulate checkout process
  showToast('Processing your order...', 'info');
  
  setTimeout(() => {
    showOrderConfirmation(orderSummary);
    
    // Clear cart after successful checkout
    cart = [];
    appliedCoupon = null;
    elements.couponInput.value = '';
    elements.couponMsg.textContent = '';
    saveToStorage(STORAGE_KEYS.CART, cart);
    renderCart();
    closeDrawer();
    
    showToast('Order placed successfully! 🎉', 'success');
  }, 2000);
}

function showOrderConfirmation(order) {
  const orderDetails = order.items
    .map(item => `${item.name} x ${item.qty} = ₹${item.total}`)
    .join('\n');
    
  const message = `🎉 ORDER CONFIRMED!\n\n${orderDetails}\n\n` +
    `Subtotal: ₹${order.subtotal}\n` +
    `${order.discount > 0 ? `Discount: -₹${order.discount}\n` : ''}` +
    `Total: ₹${order.total}\n\n` +
    `Order ID: #SO${Date.now()}\n` +
    `Estimated delivery: 2-3 business days\n\n` +
    `Thank you for shopping with Smart Shop!`;
    
  alert(message);
}

/* ---------- Drawer Management ---------- */
function openDrawer() {
  elements.overlay.classList.add('show');
  elements.drawer.classList.add('open');
  elements.drawer.setAttribute('aria-hidden', 'false');
  elements.overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  elements.overlay.classList.remove('show');
  elements.drawer.classList.remove('open');
  elements.drawer.setAttribute('aria-hidden', 'true');
  elements.overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* ---------- Enhanced Theme Management ---------- */
function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  saveToStorage(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
  updateThemeIcon(isDark);
  showToast(`${isDark ? 'Dark' : 'Light'} theme activated`, 'info');
}

function updateThemeIcon(isDark = null) {
  if (isDark === null) {
    isDark = document.documentElement.classList.contains('dark');
  }
  elements.darkToggle.innerHTML = `<i class="ri-${isDark ? 'sun' : 'moon'}-line"></i>`;
}

function restoreTheme() {
  const savedTheme = loadFromStorage(STORAGE_KEYS.THEME, 'light');
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark');
  }
  updateThemeIcon();
}

/* ---------- Keyboard Navigation ---------- */
document.addEventListener('keydown', (e) => {
  // Close drawer with Escape
  if (e.key === 'Escape' && elements.drawer.classList.contains('open')) {
    closeDrawer();
  }
  
  // Quick search with Ctrl/Cmd + K
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    elements.searchBar.focus();
  }
});

/* ---------- Performance Optimizations ---------- */
// Lazy loading for images
if ('IntersectionObserver' in window) {
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.classList.remove('lazy');
        imageObserver.unobserve(img);
      }
    });
  });
  
  // Apply to dynamically loaded images
  const observeImages = () => {
    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  };
}

// Debounced window resize handler
let resizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    // Handle responsive adjustments
  }, 150);
});
