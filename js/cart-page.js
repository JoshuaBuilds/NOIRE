
function renderFullCart() {
  const container = document.getElementById("fullCartItems");
  const items = getCartDetails();

  if (!items.length) {
    container.innerHTML = `
      <div class="empty-cart-page">
        <h2>Your shopping bag is empty.</h2>
        <p>Discover something you love.</p>
        <a href="index.html#shop" class="primary-btn">EXPLORE COLLECTION ↗</a>
      </div>
    `;
  } else {
    container.innerHTML = items.map(item => `
      <div class="full-cart-item">
        <a href="product.html?id=${item.id}">
          <img src="${item.images[0]}" alt="${item.name}">
        </a>

        <div class="full-cart-info">
          <a href="product.html?id=${item.id}">
            <h3>${item.name}</h3>
          </a>
          <p>Size: ${item.size} | Colour: ${item.color}</p>
          <strong>${money(item.price)}</strong>

          <div class="quantity-selector">
            <button data-action="decrease" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">−</button>
            <span>${item.quantity}</span>
            <button data-action="increase" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">+</button>
          </div>

          <button class="remove-item" data-action="remove" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">
            REMOVE
          </button>
        </div>

        <strong>${money(item.subtotal)}</strong>
      </div>
    `).join("");
  }

  document.getElementById("summarySubtotal").textContent =
    money(getCartTotal());

  document.getElementById("summaryTotal").textContent =
    money(getCartTotal());

  updateBagCount();
}

document.getElementById("fullCartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const size = button.dataset.size;
  const color = button.dataset.color;
  const action = button.dataset.action;

  const cart = getCart();

  const item = cart.find(p =>
    p.id === id && p.size === size && p.color === color
  );
  const product = products.find(p => p.id === id);
const availableStock = Number(product?.stock) || 0;

  if (!item) return;

 if (action === "increase") {
    if (item.quantity >= availableStock) {
        alert(`Only ${availableStock} items are available.`);
        return;
    }

    item.quantity++;
}

if (action === "decrease") {
    item.quantity--;
}
  
  if (action === "remove" || item.quantity <= 0) {
    const updated = cart.filter(p =>
      !(p.id === id && p.size === size && p.color === color)
    );
    saveCart(updated);
  } else {
    saveCart(cart);
  }

  renderFullCart();
});

document.getElementById("whatsappCheckout")
  .addEventListener("click", checkoutWhatsApp);

renderFullCart();
