
document.addEventListener("DOMContentLoaded", () => {
  const cart = getCart();
  const checkoutItems = document.getElementById("checkoutItems");
  const subtotalElement = document.getElementById("checkoutSubtotal");
  const totalElement = document.getElementById("checkoutTotal");
  const form = document.getElementById("checkoutForm");

  const subtotal = getCartTotal();

  function checkStock() {
    for (const item of cart) {
      const product = products.find(p => p.id === item.id);
      const availableStock = Number(product?.stock) || 0;

      if (!product || item.quantity > availableStock) {
        return {
          valid: false,
          message: !product
            ? "A product in your cart is no longer available."
            : `${product.name}: only ${availableStock} items are available.`
        };
      }
    }

    return { valid: true };
  }
  // DEDUCT STOCK AFTER ORDER IS PREPARED
function deductStock() {
  for (const item of cart) {
    const product = products.find(p => p.id === item.id);

    if (product) {
      product.stock = Number(product.stock) - item.quantity;
    }
  }

  // Save updated catalogue
  localStorage.setItem(
    "noireProducts",
    JSON.stringify(products)
  );
}

  function renderCheckout() {
    if (!cart.length) {
      checkoutItems.innerHTML = `
        <div class="empty-checkout">
          <p>Your shopping bag is empty.</p>
          <a href="index.html">Continue shopping →</a>
        </div>
      `;

      subtotalElement.textContent = formatMoney(0);
      totalElement.textContent = formatMoney(0);
      form.querySelector("button[type='submit']").disabled = true;
      return;
    }

    checkoutItems.innerHTML = cart.map(item => {
      const product = products.find(p => p.id === item.id);

      if (!product) return "";

      return `
        <div class="checkout-product">
          <img src="${product.images[0]}" alt="${product.name}">
          <div class="checkout-product-info">
            <h3>${product.name}</h3>
            <p>Quantity: ${item.quantity}</p>
            <strong>${formatMoney(product.price * item.quantity)}</strong>
          </div>
        </div>
      `;
    }).join("");

    subtotalElement.textContent = formatMoney(subtotal);
    totalElement.textContent = formatMoney(subtotal);
  }

  renderCheckout();

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (!cart.length) {
      showToast("Your shopping bag is empty.");
      return;
    }

    // Check stock again before creating the order
    const stockCheck = checkStock();

    if (!stockCheck.valid) {
      showToast(stockCheck.message);
      return;
    }

    const customer = {
      name: document.getElementById("customerName").value.trim(),
      phone: document.getElementById("customerPhone").value.trim(),
      address: document.getElementById("customerAddress").value.trim(),
      city: document.getElementById("customerCity").value.trim(),
      state: document.getElementById("customerState").value.trim(),
      note: document.getElementById("deliveryNote").value.trim()
    };

    if (Object.values(customer).slice(0, 5).some(value => !value)) {
      showToast("Please complete all required fields.");
      return;
    }

    const whatsappNumber = WHATSAPP_NUMBER;

    if (!whatsappNumber || whatsappNumber === "2348012345678") {
      showToast("Set your real WhatsApp number in js/store.js first.");
      return;
    }

    const orderReference = "NR-" + Date.now().toString().slice(-8);

    const order = {
      reference: orderReference,
      customer,
      items: cart.map(item => {
        const product = products.find(p => p.id === item.id);

        return {
          id: item.id,
          name: product.name,
          price: product.price,
          quantity: item.quantity
        };
      }),
      total: subtotal,
      status: "Pending",
      date: new Date().toISOString()
    };

    const itemMessage = order.items.map(item =>
      `• ${item.name} x${item.quantity} — ${formatMoney(item.price * item.quantity)}`
    ).join("\n");

    const message = `
HELLO NOIRÉ! I'd like to place an order.

ORDER REFERENCE: ${orderReference}

CUSTOMER DETAILS
Name: ${customer.name}
Phone: ${customer.phone}

DELIVERY ADDRESS
${customer.address}
${customer.city}, ${customer.state}

ORDER ITEMS
${itemMessage}

TOTAL: ${formatMoney(subtotal)}

Delivery instructions: ${customer.note || "None"}

Please confirm my order. Thank you!
`;

    const whatsappURL =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    // Open WhatsApp before saving the order or clearing the cart
    const whatsappWindow = window.open(whatsappURL, "_blank");

    if (!whatsappWindow) {
      showToast("Please allow pop-ups to continue with WhatsApp checkout.");
      return;
    }

    const previousOrders = JSON.parse(
      localStorage.getItem("noireOrders") || "[]"
    );

    previousOrders.push(order);

    localStorage.setItem(
  "noireOrders",
  JSON.stringify(previousOrders)
);

// Deduct purchased quantities from stock
deductStock();

saveCart([]);

    saveCart([]);
    updateBagCount();

    showToast("Order prepared successfully!");
  });
});
