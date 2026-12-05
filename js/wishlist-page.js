
function renderWishlist() {
  const container = document.getElementById("wishlistProducts");

  const savedIds = getWishlist();

  const savedProducts = products.filter(p =>
    savedIds.includes(p.id)
  );

  if (!savedProducts.length) {
    container.innerHTML = `
      <div class="empty-cart-page">
        <h2>Your wishlist is empty.</h2>
        <p>Save the pieces you love and find them here.</p>
        <a href="index.html#shop" class="primary-btn">
          EXPLORE COLLECTION ↗
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = savedProducts.map(product => `
    <article class="product-card">
      <div class="product-image">
        <a href="product.html?id=${product.id}">
          <img src="${product.images[0]}" alt="${product.name}">
        </a>
        <button class="wishlist-remove" data-remove="${product.id}">
          ♥
        </button>
      </div>

      <div class="product-info">
        <a href="product.html?id=${product.id}">
          <h3>${product.name}</h3>
        </a>
        <p>${money(product.price)}</p>
        <a class="wishlist-view" href="product.html?id=${product.id}">
          VIEW PRODUCT ↗
        </a>
      </div>
    </article>
  `).join("");
}

document.getElementById("wishlistProducts")
  .addEventListener("click", event => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;

    toggleWishlist(Number(button.dataset.remove));
    renderWishlist();
  });

renderWishlist();
