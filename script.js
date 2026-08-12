const API_URL = "https://fakestoreapi.com/products";

// Fallback Products Data in case FakeStoreAPI has network timeouts
const fallbackProducts = [
  { id: 1, title: "Fjallraven - Foldsack No. 1 Backpack", price: 109.95, category: "men's clothing", rating: { rate: 3.9, count: 120 }, image: "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg", color: "blue" },
  { id: 2, title: "Mens Casual Premium Slim Fit T-Shirts", price: 22.3, category: "men's clothing", rating: { rate: 4.1, count: 259 }, image: "https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg", color: "white" },
  { id: 3, title: "Mens Cotton Jacket", price: 55.99, category: "men's clothing", rating: { rate: 4.7, count: 500 }, image: "https://fakestoreapi.com/img/71li-ujtlUL._AC_UX679_.jpg", color: "black" },
  { id: 4, title: "John Hardy Women's Legends Naga Gold & Silver Bracelet", price: 695, category: "jewelery", rating: { rate: 4.6, count: 400 }, image: "https://fakestoreapi.com/img/71pWzhdJNwL._AC_UL640_QL65_ML3_.jpg", color: "green" },
  { id: 5, title: "Solid Gold Petite Micropave", price: 168, category: "jewelery", rating: { rate: 3.9, count: 70 }, image: "https://fakestoreapi.com/img/61sbMiAs0GL._AC_UL640_QL65_ML3_.jpg", color: "red" },
  { id: 6, title: "WD 2TB Elements Portable External Hard Drive", price: 64, category: "electronics", rating: { rate: 3.3, count: 203 }, image: "https://fakestoreapi.com/img/61IBBW7sLmL._AC_SL1500_.jpg", color: "black" },
  { id: 7, title: "SanDisk SSD PLUS 1TB Internal SSD", price: 109, category: "electronics", rating: { rate: 2.9, count: 470 }, image: "https://fakestoreapi.com/img/61U7T1koQqL._AC_SX679_.jpg", color: "white" },
  { id: 8, title: "BIYLACLESES Women's 3-in-1 Snowboard Jacket", price: 56.99, category: "women's clothing", rating: { rate: 2.6, count: 235 }, image: "https://fakestoreapi.com/img/51Y5NI-I5jL._AC_UX679_.jpg", color: "red" }
];

let globalProducts = [];
let activeCategory = "all";
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Helper for Toast / Message Box
function showMessage(elementId, text, isSuccess) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = text;
  el.className = isSuccess ? "auth-message success" : "auth-message error";
  el.style.display = "block";
}

// -------------------------------------------------------------
// PART 1: USER AUTHENTICATION & LOCALSTORAGE PERSISTENCE
// -------------------------------------------------------------

function handleSignup() {
  const firstName = document.getElementById("signup-firstname").value.trim();
  const lastName = document.getElementById("signup-lastname").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;
  const confirmPassword = document.getElementById("signup-confirm-password").value;

  if (password !== confirmPassword) {
    showMessage("signup-message", "Passwords do not match!", false);
    return;
  }
  if (password.length < 6) {
    showMessage("signup-message", "Password must be at least 6 characters.", false);
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    showMessage("signup-message", "User with this email already exists!", false);
    return;
  }

  const newUser = { firstName, lastName, email, password };
  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));

  showMessage("signup-message", "Signup Successful! Redirecting to login...", true);
  setTimeout(() => {
    window.location.href = "login.html";
  }, 1200);
}

function handleLogin() {
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    showMessage("login-message", "Invalid email or password!", false);
    return;
  }

  // Generate Token & Set Current User
  const token = "token_" + Math.random().toString(36).substring(2);
  localStorage.setItem("token", token);
  localStorage.setItem("currentUser", JSON.stringify(user));

  showMessage("login-message", "Login Successful! Redirecting to shop...", true);
  setTimeout(() => {
    window.location.href = "shop.html";
  }, 1000);
}

function handleLogout() {
  localStorage.removeItem("token");
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

function checkAuthAccess() {
  const token = localStorage.getItem("token");
  const currentPage = window.location.pathname.split("/").pop();

  // Protected Pages: shop.html, cart.html, profile.html
  const protectedPages = ["shop.html", "cart.html", "profile.html"];
  if (protectedPages.includes(currentPage) && !token) {
    window.location.href = "login.html";
  }

  // Update Navbar UI
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const navLogin = document.getElementById("nav-login-btn");
  const navSignup = document.getElementById("nav-signup-btn");

  if (currentUser && token) {
    if (navLogin) navLogin.style.display = "none";
    if (navSignup) navSignup.style.display = "none";
  }
}

// -------------------------------------------------------------
// PART 3, 4 & 5: PRODUCT FETCHING, FILTERING & SORTING
// -------------------------------------------------------------

function fetchProducts() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  grid.innerHTML = `<p class="loading-text"><i class="fa-solid fa-spinner fa-spin"></i> Fetching FakeStoreAPI Products...</p>`;

  fetch(API_URL)
    .then(res => res.json())
    .then(data => {
      // Assign mock colors to products for color filter support
      const colors = ["red", "blue", "green", "black", "white"];
      globalProducts = data.map((item, idx) => ({
        ...item,
        color: colors[idx % colors.length]
      }));
      applyFilters();
    })
    .catch(err => {
      console.warn("FakeStoreAPI failed, using fallback dataset:", err);
      globalProducts = fallbackProducts;
      applyFilters();
    });
}

function updatePriceSlider(val) {
  const priceVal = document.getElementById("price-value");
  if (priceVal) priceVal.textContent = val;
  applyFilters();
}

function setCategoryFilter(category, btnElement) {
  activeCategory = category;
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  if (btnElement) btnElement.classList.add("active");
  applyFilters();
}

function applyFilters() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  const searchQuery = (document.getElementById("searchInput")?.value || "").toLowerCase().trim();
  const maxPrice = parseFloat(document.getElementById("price-range")?.value || 1000);
  const sortOption = document.getElementById("sort-select")?.value || "default";

  const selectedColors = Array.from(document.querySelectorAll(".color-filter:checked")).map(cb => cb.value);
  const selectedRatings = Array.from(document.querySelectorAll(".rating-filter:checked")).map(cb => parseFloat(cb.value));

  let filtered = globalProducts.filter(item => {
    // Search Filter
    const titleMatch = item.title.toLowerCase().includes(searchQuery);
    
    // Category Filter
    const categoryMatch = activeCategory === "all" || item.category.toLowerCase() === activeCategory.toLowerCase();
    
    // Price Filter
    const priceMatch = item.price <= maxPrice;

    // Color Filter
    const colorMatch = selectedColors.length === 0 || selectedColors.includes(item.color);

    // Rating Filter
    const ratingVal = item.rating ? item.rating.rate : 4;
    const ratingMatch = selectedRatings.length === 0 || selectedRatings.some(minR => ratingVal >= minR);

    return titleMatch && categoryMatch && priceMatch && colorMatch && ratingMatch;
  });

  // Sorting
  if (sortOption === "price-low-high") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortOption === "price-high-low") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortOption === "rating-high-low") {
    filtered.sort((a, b) => (b.rating ? b.rating.rate : 0) - (a.rating ? a.rating.rate : 0));
  }

  renderProductsGrid(filtered);
}

function renderProductsGrid(products) {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = `<p class="empty-products-msg">No products matched your search or filters.</p>`;
    return;
  }

  grid.innerHTML = products.map(item => `
    <div class="product-card">
      <div class="card-img-wrapper">
        <img src="${item.image}" alt="${item.title}" class="product-img">
      </div>
      <div class="product-details">
        <h4 class="product-title" title="${item.title}">${item.title}</h4>
        <div class="product-meta">
          <span class="product-price">$${item.price.toFixed(2)}</span>
          <span class="product-rating">★ ${item.rating ? item.rating.rate : "4.0"}</span>
        </div>
        <button class="btn-add-cart" onclick="addToCart(${item.id})">
          <i class="fa-solid fa-cart-plus"></i> Add To Cart
        </button>
      </div>
    </div>
  `).join("");
}

// -------------------------------------------------------------
// PART 2 & 8: SHOPPING CART MANAGEMENT & CHECKOUT
// -------------------------------------------------------------

function updateCartBadge() {
  const badge = document.getElementById("cart-count-badge");
  if (!badge) return;
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = totalCount;
}

function addToCart(productId) {
  const product = globalProducts.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartBadge();
  alert(`Added "${product.title}" to your cart!`);
}

function updateCartQuantity(productId, change) {
  cart = cart.map(item => {
    if (item.id === productId) {
      const newQty = item.quantity + change;
      return newQty > 0 ? { ...item, quantity: newQty } : null;
    }
    return item;
  }).filter(Boolean);

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartBadge();
  renderCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartBadge();
  renderCartUI();
}

function renderCartUI() {
  const cartContainer = document.getElementById("cart-items-container");
  const subtotalEl = document.getElementById("subtotal-amount");
  const totalEl = document.getElementById("total-amount");
  if (!cartContainer) return;

  if (cart.length === 0) {
    cartContainer.innerHTML = `<p class="empty-cart-msg">Your cart is currently empty. <a href="shop.html">Browse products</a></p>`;
    if (subtotalEl) subtotalEl.textContent = "0.00";
    if (totalEl) totalEl.textContent = "0.00";
    return;
  }

  let totalSum = 0;
  cartContainer.innerHTML = cart.map(item => {
    const itemTotal = item.price * item.quantity;
    totalSum += itemTotal;

    return `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.title}" class="cart-item-img">
        <div class="cart-item-info">
          <h4>${item.title}</h4>
          <p class="cart-item-price">$${item.price.toFixed(2)} each</p>
        </div>
        <div class="quantity-controls">
          <button onclick="updateCartQuantity(${item.id}, -1)">-</button>
          <span>${item.quantity}</span>
          <button onclick="updateCartQuantity(${item.id}, 1)">+</button>
        </div>
        <div class="cart-item-total">$${itemTotal.toFixed(2)}</div>
        <button class="btn-remove" onclick="removeFromCart(${item.id})" title="Remove item">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;
  }).join("");

  if (subtotalEl) subtotalEl.textContent = totalSum.toFixed(2);
  if (totalEl) totalEl.textContent = totalSum.toFixed(2);
}

function handleCheckout() {
  if (cart.length === 0) {
    alert("Your cart is empty! Add products before checking out.");
    return;
  }

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Razorpay Integration / Checkout Confirmation
  if (typeof Razorpay !== "undefined") {
    const options = {
      key: "rzp_test_mockKey12345",
      amount: Math.round(totalAmount * 100),
      currency: "USD",
      name: "MeShop. Store",
      description: "Order Payment",
      handler: function (response) {
        alert("🎉 Payment Successful! Order Confirmed. Thank you for shopping with MeShop!");
        cart = [];
        localStorage.removeItem("cart");
        updateCartBadge();
        renderCartUI();
      },
      prefill: {
        name: "MeShop User",
        email: "user@meshop.com"
      },
      theme: {
        color: "#6366f1"
      }
    };
    try {
      const rzp = new Razorpay(options);
      rzp.open();
    } catch (e) {
      simulateSuccessfulPurchase(totalAmount);
    }
  } else {
    simulateSuccessfulPurchase(totalAmount);
  }
}

function simulateSuccessfulPurchase(amount) {
  const userConfirm = confirm(`Proceed to pay $${amount.toFixed(2)} for your MeShop order?`);
  if (userConfirm) {
    alert("🎉 Payment Successful! Order Confirmed. Thank you for shopping with MeShop!");
    cart = [];
    localStorage.removeItem("cart");
    updateCartBadge();
    renderCartUI();
  }
}

// -------------------------------------------------------------
// PART 7: PROFILE PAGE MANAGEMENT
// -------------------------------------------------------------

function renderProfileUI() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  const fnInput = document.getElementById("profile-firstname");
  const lnInput = document.getElementById("profile-lastname");
  const nameDisplay = document.getElementById("profile-display-name");
  const emailDisplay = document.getElementById("profile-display-email");

  if (fnInput) fnInput.value = currentUser.firstName || "";
  if (lnInput) lnInput.value = currentUser.lastName || "";
  if (nameDisplay) nameDisplay.textContent = `${currentUser.firstName || ""} ${currentUser.lastName || ""}`;
  if (emailDisplay) emailDisplay.textContent = currentUser.email || "";
}

function handleProfileUpdate() {
  let currentUser = JSON.parse(localStorage.getItem("currentUser"));
  let users = JSON.parse(localStorage.getItem("users")) || [];

  if (!currentUser) return;

  const newFn = document.getElementById("profile-firstname").value.trim();
  const newLn = document.getElementById("profile-lastname").value.trim();
  const oldPass = document.getElementById("profile-old-password").value;
  const newPass = document.getElementById("profile-new-password").value;

  if (oldPass && oldPass !== currentUser.password) {
    showMessage("profile-message", "Old password does not match!", false);
    return;
  }

  currentUser.firstName = newFn;
  currentUser.lastName = newLn;
  if (newPass) currentUser.password = newPass;

  // Update in Users Array
  users = users.map(u => u.email === currentUser.email ? currentUser : u);

  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  localStorage.setItem("users", JSON.stringify(users));

  showMessage("profile-message", "Profile updated successfully!", true);
  renderProfileUI();
}

// -------------------------------------------------------------
// INITIALIZATION ON PAGE LOAD
// -------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  checkAuthAccess();
  updateCartBadge();

  const currentPage = window.location.pathname.split("/").pop();

  if (currentPage === "shop.html") {
    fetchProducts();
  } else if (currentPage === "cart.html") {
    renderCartUI();
  } else if (currentPage === "profile.html") {
    renderProfileUI();
  }
});
