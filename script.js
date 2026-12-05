
let activeFilter = "All";

const productGrid = document.getElementById("productGrid");

function displayProducts() {
  const search = document.getElementById("searchInput")
    .value.toLowerCase();

  let filtered = products.filter(product => {
    const categoryMatch =
      activeFilter === "All" || product.category === activeFilter;

    const searchMatch =
      product.name.toLowerCase().includes(search);

    return categoryMatch && searchMatch;
  });

  const sorting = document.getElementById("sortSelect").value;

  if (sorting === "low") {
    filtered.sort((a, b) => a.price - b.price);
  }

  if (sorting === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">

      <div class="product-image">

        <a href="product.html?id=${product.id}">
          <img src="${product.images[0]}" alt="${product.name}" loading="lazy">
        </a>

        <span class="product-tag">${product.tag}</span>

        <button class="quick-add" data-add="${product.id}">
          VIEW PRODUCT ↗
        </button>

        <button class="wishlist-remove" data-wishlist="${product.id}">
          ${getWishlist().includes(product.id) ? "♥" : "♡"}
        </button>

      </div>

      <div class="product-info">
        <a href="product.html?id=${product.id}">
          <h3>${product.name}</h3>
        </a>
        <p>${money(product.price)}</p>
      </div>

    </article>
  `).join("");

  if (!filtered.length) {
    productGrid.innerHTML =
      '<p class="empty-cart">No products found.</p>';
  }
}

// Product navigation
productGrid.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");
  const wishButton = event.target.closest("[data-wishlist]");

  if (addButton) {
    window.location.href =
      `product.html?id=${addButton.dataset.add}`;
  }

  if (wishButton) {
    event.preventDefault();
    event.stopPropagation();

    toggleWishlist(Number(wishButton.dataset.wishlist));
    displayProducts();
  }
});

// Category filters
document.querySelectorAll(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-btn.active")
      ?.classList.remove("active");

    button.classList.add("active");

    activeFilter = button.dataset.filter;
    displayProducts();
  });
});

// Category cards
document.querySelectorAll(".category-card").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.category;

    document.querySelectorAll(".filter-btn").forEach(filter => {
      filter.classList.toggle(
        "active",
        filter.dataset.filter === activeFilter
      );
    });

    displayProducts();

    document.getElementById("shop").scrollIntoView({
      behavior: "smooth"
    });
  });
});

// Search
document.getElementById("searchToggle").addEventListener("click", () => {
  document.getElementById("searchPanel").classList.toggle("show");
  document.getElementById("searchInput").focus();
});

document.getElementById("closeSearch").addEventListener("click", () => {
  document.getElementById("searchPanel").classList.remove("show");
});

document.getElementById("searchInput").addEventListener("input", displayProducts);

// Sorting
document.getElementById("sortSelect").addEventListener("change", displayProducts);

// Cart drawer
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function renderMiniCart() {
  const container = document.getElementById("cartItems");
  const items = getCartDetails();

  if (!items.length) {
    container.innerHTML = `
      <div class="empty-cart">
        <h3>Your bag is empty.</h3>
        <p>Discover something you love.</p>
      </div>
    `;
  } else {
    container.innerHTML = items.map(item => `
      <div class="cart-item">
        <a href="product.html?id=${item.id}">
          <img src="${item.images[0]}" alt="${item.name}">
        </a>

        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p>${money(item.subtotal)}</p>
          <small>${item.size} / ${item.color}</small>

          <div class="quantity-controls">
            <button data-action="decrease" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">−</button>
            <span>${item.quantity}</span>
            <button data-action="increase" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">+</button>
          </div>

          <button class="remove-btn" data-action="remove" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">
            REMOVE
          </button>
        </div>
      </div>
    `).join("");
  }

  document.getElementById("cartTotal").textContent =
    money(getCartTotal());
}

function openCart() {
  renderMiniCart();
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("show");
  document.body.style.overflow = "";
}

document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const cart = getCart();
  const id = Number(button.dataset.id);
  const size = button.dataset.size;
  const color = button.dataset.color;

  const item = cart.find(p =>
    p.id === id && p.size === size && p.color === color
  );

  if (!item) return;

  if (button.dataset.action === "increase") item.quantity++;
  if (button.dataset.action === "decrease") item.quantity--;

  if (button.dataset.action === "remove" || item.quantity <= 0) {
    saveCart(cart.filter(p =>
      !(p.id === id && p.size === size && p.color === color)
    ));
  } else {
    saveCart(cart);
  }

  renderMiniCart();
});

// Checkout
document.getElementById("checkoutBtn")
  .addEventListener("click", checkoutWhatsApp);

// Mobile navigation
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("show");
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("navLinks").classList.remove("show");
  });
});

// Back to top
window.addEventListener("scroll", () => {
  document.getElementById("backToTop")
    .classList.toggle("show", window.scrollY > 400);
});

document.getElementById("backToTop").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Newsletter interaction
document.getElementById("newsletterForm").addEventListener("submit", event => {
  event.preventDefault();
  showStoreMessage("Thank you for subscribing!");
  event.target.reset();
});

// Initial load
displayProducts();
renderMiniCart();
