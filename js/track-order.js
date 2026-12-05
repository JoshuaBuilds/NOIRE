
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("trackForm");
  const result = document.getElementById("trackResult");

  const statuses = [
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered"
  ];

  form.addEventListener("submit", event => {
    event.preventDefault();

    const reference = document
      .getElementById("orderReference")
      .value.trim()
      .toUpperCase();

    const orders = JSON.parse(
      localStorage.getItem("noireOrders") || "[]"
    );

    const order = orders.find(item =>
      (item.reference || "").toUpperCase() === reference
    );

    result.hidden = false;

    if (!order) {
      result.innerHTML = `
        <h3>Order not found</h3>
        <p>We couldn't find an order with that reference.
        Please check the reference and try again.</p>
      `;
      return;
    }

    const status = order.status || "Pending";
    const currentIndex = statuses.indexOf(status);

    const progressHTML = statuses.map((step, index) => `
      <div class="track-progress-step ${
        currentIndex >= index ? "active" : ""
      }">
        <span></span>
        ${step}
      </div>
    `).join("");

    result.innerHTML = `
      <p>ORDER REFERENCE</p>
      <h3>${escapeHTML(order.reference)}</h3>

      <p>ORDER STATUS</p>
      <div class="track-status">${escapeHTML(status.toUpperCase())}</div>

      <div class="track-progress">
        ${progressHTML}
      </div>

      <p>Customer: ${escapeHTML(order.customer?.name || "Customer")}</p>
      <p>Order total: ${formatMoney(order.total || 0)}</p>
      <p>Order date: ${
        order.date
          ? new Date(order.date).toLocaleDateString("en-NG")
          : "Unavailable"
      }</p>
    `;
  });

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }
});
