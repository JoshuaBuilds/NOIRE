
const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("id"));

const product = products.find(p => p.id === productId);
const detail = document.getElementById("productDetail");

if (!product) {
  detail.innerHTML = `
    <div class="empty-cart">
      <h2>Product not found</h2>
      <a class="primary-btn" href="index.html#shop">BACK TO SHOP</a>
    </div>
  `;
} else {
  document.title = `${product.name} | NOIRÉ`;

  document.getElementById("breadcrumbName").textContent = product.name;

  detail.innerHTML = `
    <div class="detail-gallery">
      <div class="main-product-image">
        <img id="mainProductImage" src="${product.images[0]}" alt="${product.name}">
      </div>

      <div class="thumbnail-gallery">
        ${product.images.map((image, index) => `
          <button class="thumbnail ${index === 0 ? "selected" : ""}" data-image="${image}">
            <img src="${image}" alt="Product view ${index + 1}">
          </button>
        `).join("")}
      </div>
    </div>

    <div class="detail-info">
      <span class="eyebrow">${product.category} COLLECTION</span>
      <h1>${product.name}</h1>
      <p class="detail-price">${money(product.price)}</p>
      <div class="stock-status" id="stockStatus"></div>
      <p class="detail-description">${product.description}</p>

      <div class="option-group">
        <label>SELECT SIZE</label>
        <div class="option-buttons" id="sizeOptions">
          ${product.sizes.map((size, index) => `
            <button class="option-btn ${index === 0 ? "selected" : ""}" data-value="${size}">
              ${size}
            </button>
          `).join("")}
        </div>
      </div>

      <div class="option-group">
        <label>SELECT COLOUR</label>
        <div class="option-buttons" id="colorOptions">
          ${product.colors.map((color, index) => `
            <button class="option-btn ${index === 0 ? "selected" : ""}" data-value="${color}">
              ${color}
            </button>
          `).join("")}
        </div>
      </div>

      <div class="option-group">
        <label>QUANTITY</label>
        <div class="quantity-selector">
          <button id="minusQuantity">−</button>
          <span id="selectedQuantity">1</span>
          <button id="plusQuantity">+</button>
        </div>
      </div>

     <button class="checkout-btn detail-add" id="addProduct">
  ADD TO SHOPPING BAG
</button>

<p class="stock-message" id="stockMessage"></p>

      <button class="wishlist-detail" id="saveProduct">
        ♡ SAVE TO WISHLIST
      </button>

      <div class="product-extra">
        <p>✓ Carefully selected fashion</p>
        <p>✓ Order securely through WhatsApp</p>
        <p>✓ Delivery details confirmed after ordering</p>
      </div>
    </div>
  `;

  let selectedSize = product.sizes[0];
  let selectedColor = product.colors[0];
  let quantity = 1;
  // PRODUCT STOCK AVAILABILITY

const stockStatus = document.getElementById("stockStatus");
const stockMessage = document.getElementById("stockMessage");
const addProductButton = document.getElementById("addProduct");

const availableStock = Number(product.stock) || 0;

if (availableStock > 5) {
    stockStatus.textContent = "● IN STOCK";
    stockStatus.className = "stock-status in-stock";
} else if (availableStock > 0) {
    stockStatus.textContent = `● ONLY ${availableStock} LEFT`;
    stockStatus.className = "stock-status low-stock";
} else {
    stockStatus.textContent = "● SOLD OUT";
    stockStatus.className = "stock-status out-stock";
    addProductButton.disabled = true;
    addProductButton.textContent = "SOLD OUT";
    stockMessage.textContent = "This product is currently unavailable.";
}

  document.querySelectorAll(".thumbnail").forEach(button => {
    button.addEventListener("click", () => {
      document.getElementById("mainProductImage").src = button.dataset.image;

      document.querySelector(".thumbnail.selected")
        ?.classList.remove("selected");

      button.classList.add("selected");
    });
  });

  document.querySelectorAll("#sizeOptions .option-btn").forEach(button => {
    button.addEventListener("click", () => {
      selectedSize = button.dataset.value;

      document.querySelector("#sizeOptions .selected")
        ?.classList.remove("selected");

      button.classList.add("selected");
    });
  });

  document.querySelectorAll("#colorOptions .option-btn").forEach(button => {
    button.addEventListener("click", () => {
      selectedColor = button.dataset.value;

      document.querySelector("#colorOptions .selected")
        ?.classList.remove("selected");

      button.classList.add("selected");
    });
  });

  document.getElementById("minusQuantity").addEventListener("click", () => {
    quantity = Math.max(1, quantity - 1);
    document.getElementById("selectedQuantity").textContent = quantity;
  });

  document.getElementById("plusQuantity").addEventListener("click", () => {
    quantity = Math.min(20, quantity + 1);
    document.getElementById("selectedQuantity").textContent = quantity;
  });

 document.getElementById("addProduct").addEventListener("click", () => {

    const currentStock = Number(product.stock) || 0;

    if (currentStock <= 0) {
        alert("Sorry, this product is sold out.");
        return;
    }

    if (quantity > currentStock) {
        alert(`Only ${currentStock} items are available.`);
        return;
    }

    addToCart(product.id, selectedSize, selectedColor, quantity);

});

  document.getElementById("saveProduct").addEventListener("click", event => {
    const saved = toggleWishlist(product.id);
    event.currentTarget.textContent =
      saved ? "♥ SAVED TO WISHLIST" : "♡ SAVE TO WISHLIST";
  });

  const related = products.filter(p =>
    p.category === product.category && p.id !== product.id
  ).slice(0, 3);

  document.getElementById("relatedProducts").innerHTML =
    related.map(p => `
      <article class="product-card">
        <a href="product.html?id=${p.id}">
          <div class="product-image">
            <img src="${p.images[0]}" alt="${p.name}" loading="lazy">
          </div>
          <div class="product-info">
            <h3>${p.name}</h3>
            <p>${money(p.price)}</p>
          </div>
        </a>
      </article>
    `).join("");
}
// =====================================
// NOIRÉ CUSTOMER REVIEW SYSTEM
// =====================================

const reviewForm = document.getElementById("reviewForm");
const reviewList = document.getElementById("reviewList");
const averageRating = document.getElementById("averageRating");
const averageStars = document.getElementById("averageStars");
const totalReviews = document.getElementById("totalReviews");

// let selectedRating = 0;

// Get reviews for this particular product
function getProductReviews() {
    const allReviews = JSON.parse(
        localStorage.getItem("noireReviews") || "{}"
    );

    return allReviews[productId] || [];
}

// Save reviews
function saveProductReviews(reviews) {
    const allReviews = JSON.parse(
        localStorage.getItem("noireReviews") || "{}"
    );

    allReviews[productId] = reviews;

    localStorage.setItem(
        "noireReviews",
        JSON.stringify(allReviews)
    );
}

// Display stars
function displayStars(rating) {
    return "★".repeat(rating) + "☆".repeat(5 - rating);
}

// Display reviews
function displayReviews() {
    if (!product) return;

    const reviews = getProductReviews();

    if (reviews.length === 0) {
        reviewList.innerHTML =
            "<p>No reviews yet. Be the first to review this product.</p>";

        averageRating.textContent = "0.0";
        averageStars.textContent = "☆☆☆☆☆";
        totalReviews.textContent = "0 customer reviews";

        return;
    }

    const average = reviews.reduce(
        (sum, review) => sum + review.rating, 0
    ) / reviews.length;

    averageRating.textContent = average.toFixed(1);
    averageStars.textContent = displayStars(Math.round(average));

    totalReviews.textContent =
        `${reviews.length} customer review${reviews.length === 1 ? "" : "s"}`;

    reviewList.innerHTML = reviews.map(review => `
        <div class="customer-review">
            <div class="review-top">
                <strong>${escapeReviewText(review.name)}</strong>
                <span>${displayStars(review.rating)}</span>
            </div>

            <p>${escapeReviewText(review.message)}</p>

            <small>${escapeReviewText(review.date)}</small>
        </div>
    `).join("");
}

// Protect displayed text from HTML injection
function escapeReviewText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Select rating
document.querySelectorAll("#ratingInput button").forEach(button => {
    button.addEventListener("click", () => {
        selectedRating = Number(button.dataset.rating);

        document.querySelectorAll("#ratingInput button").forEach(star => {
            star.classList.toggle(
                "active",
                Number(star.dataset.rating) <= selectedRating
            );
        });
    });
});

// Submit review
reviewForm.addEventListener("submit", event => {
    event.preventDefault();

    if (!product) return;

    if (selectedRating === 0) {
        alert("Please select a star rating.");
        return;
    }

    const name = document.getElementById("reviewName").value.trim();
    const message = document.getElementById("reviewMessage").value.trim();

    if (!name || !message) {
        alert("Please complete all review fields.");
        return;
    }

    const reviews = getProductReviews();

    reviews.unshift({
        name: name,
        rating: selectedRating,
        message: message,
        date: new Date().toLocaleDateString()
    });

    saveProductReviews(reviews);

    reviewForm.reset();
    selectedRating = 0;

    document.querySelectorAll("#ratingInput button").forEach(star => {
        star.classList.remove("active");
    });

    displayReviews();

    alert("Thank you! Your review has been submitted.");
});

// Load existing reviews
if (product) {
    displayReviews();
}
