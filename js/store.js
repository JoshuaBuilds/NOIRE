
const WHATSAPP_NUMBER = "2349133818776";

const money = amount =>
  "₦" + Number(amount).toLocaleString("en-NG");

function getCart() {
  return JSON.parse(localStorage.getItem("noireCart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("noireCart", JSON.stringify(cart));
  updateBagCount();
}

function getWishlist() {
  return JSON.parse(localStorage.getItem("noireWishlist") || "[]");
}

function saveWishlist(items) {
  localStorage.setItem("noireWishlist", JSON.stringify(items));
  updateWishlistCount();
}

function addToCart(id, size = "One Size", color = "Default", quantity = 1) {
  const product = products.find(p => p.id === Number(id));
  if (!product) return;

  const cart = getCart();

  const existing = cart.find(item =>
    item.id === product.id &&
    item.size === size &&
    item.color === color
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      size,
      color,
      quantity
    });
  }

  saveCart(cart);
  showStoreMessage("Added to your shopping bag");
}

function updateBagCount() {
  const count = getCart().reduce(
    (sum, item) => sum + item.quantity, 0
  );

  document.querySelectorAll(".bag-count").forEach(el => {
    el.textContent = count;
  });
}

function updateWishlistCount() {
  const count = getWishlist().length;

  document.querySelectorAll(".wishlist-count").forEach(el => {
    el.textContent = count;
  });
}

function toggleWishlist(id) {
  id = Number(id);

  const wishlist = getWishlist();
  const exists = wishlist.includes(id);

  const updated = exists
    ? wishlist.filter(item => item !== id)
    : [...wishlist, id];

  saveWishlist(updated);

  showStoreMessage(
    exists ? "Removed from wishlist" : "Saved to wishlist"
  );

  return !exists;
}

function getCartDetails() {
  return getCart().map(item => {
    const product = products.find(p => p.id === item.id);

    return product ? {
      ...product,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      subtotal: product.price * item.quantity
    } : null;
  }).filter(Boolean);
}

function getCartTotal() {
  return getCartDetails().reduce(
    (sum, item) => sum + item.subtotal, 0
  );
}

function showStoreMessage(message) {
  let toast = document.getElementById("storeToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "storeToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.noireToastTimer);

  window.noireToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function checkoutWhatsApp() {
  const items = getCartDetails();

  if (!items.length) {
    showStoreMessage("Your shopping bag is empty");
    return;
  }

  if (!/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
    showStoreMessage("Please configure the WhatsApp number");
    return;
  }

  let message = "Hello NOIRÉ! I'd like to place an order.\n\n";

  items.forEach((item, index) => {
    message += `${index + 1}. ${item.name}\n`;
    message += `Size: ${item.size}\n`;
    message += `Colour: ${item.color}\n`;
    message += `Quantity: ${item.quantity}\n`;
    message += `Subtotal: ${money(item.subtotal)}\n\n`;
  });

  message += `ORDER TOTAL: ${money(getCartTotal())}\n\n`;
  message += "Please confirm availability and delivery details.";

  const url =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank", "noopener,noreferrer");
}

document.addEventListener("DOMContentLoaded", () => {
  updateBagCount();
  updateWishlistCount();
});
