# MeShop - Shopping Cart Capstone Application

A full-featured E-Commerce Shopping Cart web application built with HTML5, CSS3 (Google Fonts Inter design system), and vanilla JavaScript for AccioJob Frontend 3 (F3) Capstone Project evaluation.

## 🔗 Submission Links
- **GitHub Repository**: [https://github.com/ARAVINTH0022/shopping-cart-app](https://github.com/ARAVINTH0022/shopping-cart-app)
- **Live Deployed App**: [https://aravinth0022.github.io/shopping-cart-app/](https://aravinth0022.github.io/shopping-cart-app/)

## ✨ Key Features & Requirements Covered
1. **6 Pages (Part 1, 6, & 7)**:
   - `index.html`: Landing page with hero banner & featured categories.
   - `signup.html`: Form registration with validation & LocalStorage persistence (`users`).
   - `login.html`: Authenticates users, generates session `token`, & sets `currentUser`.
   - `shop.html`: Protected catalog page fetching FakeStoreAPI products (`https://fakestoreapi.com/products`).
   - `cart.html`: Protected shopping cart with quantity controls, subtotal/total calculations & Razorpay checkout integration.
   - `profile.html`: Protected profile editing page (update names, old/new password update, logout).
2. **Product Fetching & Filtering (Part 3, 4, & 5)**:
   - Dynamic search input filtering products by title.
   - Category filter tabs (`All`, `Men's Clothing`, `Women's Clothing`, `Jewelery`, `Electronics`).
   - Sidebar filters for color checkboxes (Red, Blue, Green, Black, White), price range slider, and ratings.
   - Sorting by Price (Low to High, High to Low) and Rating.
3. **Cart Management & Checkout (Part 2 & 8)**: Add/remove items, quantity increments/decrements, subtotal updates, LocalStorage `cart` array, and Razorpay checkout SDK integration.
