
document.addEventListener("DOMContentLoaded", () => {
  const ordersTableBody = document.getElementById("ordersTableBody");
  const ordersEmpty = document.getElementById("ordersEmpty");
  const orderSearch = document.getElementById("orderSearch");
  const orderFilter = document.getElementById("orderFilter");
  const orderModal = document.getElementById("orderModal");
  const orderDetailsContent = document.getElementById("orderDetailsContent");

  let orders = JSON.parse(localStorage.getItem("noireOrders") || "[]");

  const money = amount =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(amount || 0);

  function saveOrders() {
    localStorage.setItem("noireOrders", JSON.stringify(orders));
  }
  function restoreOrderStock(order) {
  const savedProducts = JSON.parse(
    localStorage.getItem("noireProducts") || "[]"
  );

  const orderItems = order.items || [];

  if (!savedProducts.length || !orderItems.length) {
    showToast("Could not find product inventory.");
    return false;
  }

  const updates = orderItems.map(item => ({
    product: savedProducts.find(
      product => String(product.id) === String(item.id)
    ),
    quantity: Number(item.quantity)
  }));

  const invalidItem = updates.some(item =>
    !item.product ||
    !Number.isFinite(item.quantity) ||
    item.quantity <= 0
  );

  if (invalidItem) {
    showToast("Could not restore stock. Check the product records.");
    return false;
  }

  updates.forEach(item => {
    item.product.stock =
      (Number(item.product.stock) || 0) + item.quantity;
  });

  localStorage.setItem(
    "noireProducts",
    JSON.stringify(savedProducts)
  );

  order.stockRestored = true;

  return true;
}

  function showToast(message) {
    const toast = document.getElementById("adminToast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => toast.classList.remove("show"), 2500);
  }

  function updateStatistics() {
    document.getElementById("totalOrders").textContent = orders.length;

    document.getElementById("pendingOrders").textContent =
      orders.filter(order => order.status === "Pending").length;

    document.getElementById("processingOrders").textContent =
      orders.filter(order =>
        ["Confirmed", "Processing", "Shipped"].includes(order.status)
      ).length;

    document.getElementById("completedOrders").textContent =
      orders.filter(order => order.status === "Delivered").length;
  }

  function renderOrders() {
    const search = orderSearch.value.toLowerCase();
    const filter = orderFilter.value;

    const filteredOrders = orders.filter(order => {
      const customer = order.customer || {};

      const matchesSearch =
        (order.reference || "").toLowerCase().includes(search) ||
        (customer.name || "").toLowerCase().includes(search) ||
        (customer.phone || "").toLowerCase().includes(search);

      const matchesFilter =
        filter === "all" || order.status === filter;

      return matchesSearch && matchesFilter;
    });

    filteredOrders.sort((a, b) =>
      new Date(b.date) - new Date(a.date)
    );

    ordersEmpty.hidden = filteredOrders.length !== 0;
    ordersTableBody.innerHTML = "";

    filteredOrders.forEach(order => {
      const customer = order.customer || {};

      const row = document.createElement("tr");

      const values = [
        order.reference || "N/A",
        customer.name || "Unknown",
        order.date
          ? new Date(order.date).toLocaleDateString("en-NG")
          : "N/A",
        money(order.total),
        order.status || "Pending"
      ];

      values.forEach((value, index) => {
        const cell = document.createElement("td");

        if (index === 0 || index === 3) {
          const strong = document.createElement("strong");
          strong.textContent = value;
          cell.appendChild(strong);
        } else if (index === 4) {
          const badge = document.createElement("span");
          badge.className = "order-status";
          badge.textContent = value;
          cell.appendChild(badge);
        } else {
          cell.textContent = value;
        }

        row.appendChild(cell);
      });

      const actionCell = document.createElement("td");
      const viewButton = document.createElement("button");

      viewButton.className = "order-action-btn";
      viewButton.textContent = "VIEW";
      viewButton.addEventListener("click", () => viewOrder(order.reference));

      actionCell.appendChild(viewButton);
      row.appendChild(actionCell);

      ordersTableBody.appendChild(row);
    });

    updateStatistics();
  }

  function viewOrder(reference) {
    const order = orders.find(item => item.reference === reference);

    if (!order) return;

    const customer = order.customer || {};

    const itemsHTML = (order.items || []).map(item => `
      <div class="order-detail-item">
        <span>${escapeHTML(item.name)} × ${Number(item.quantity) || 0}</span>
        <strong>${money((Number(item.price) || 0) * (Number(item.quantity) || 0))}</strong>
      </div>
    `).join("");

    orderDetailsContent.innerHTML = `
      <div class="order-detail-block">
        <p>ORDER REFERENCE</p>
        <strong>${escapeHTML(order.reference || "N/A")}</strong>
      </div>

      <div class="order-detail-block">
        <p>CUSTOMER</p>
        <strong>${escapeHTML(customer.name || "N/A")}</strong>
        <p>${escapeHTML(customer.phone || "N/A")}</p>
      </div>

      <div class="order-detail-block">
        <p>DELIVERY ADDRESS</p>
        <strong>${escapeHTML(customer.address || "N/A")}</strong>
        <p>${escapeHTML(customer.city || "")}, ${escapeHTML(customer.state || "")}</p>
        <p>${escapeHTML(customer.note || "No delivery instructions")}</p>
      </div>

      <div class="order-detail-block">
        <p>ORDER ITEMS</p>
        ${itemsHTML || "<p>No item details available.</p>"}
      </div>

      <div class="order-detail-total">
        <span>ORDER TOTAL</span>
        <strong>${money(order.total)}</strong>
      </div>

      <label class="order-status-label">
        UPDATE ORDER STATUS
        <select id="updateOrderStatus">
          ${["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"]
            .map(status => `
              <option value="${status}" ${order.status === status ? "selected" : ""}>
                ${status}
              </option>
            `).join("")}
        </select>
      </label>

      <button class="save-order-status" id="saveOrderStatus">
        SAVE STATUS
      </button>

      <button class="delete-order-btn" id="deleteOrder">
        DELETE ORDER
      </button>
    `;

    orderModal.classList.add("active");

   document.getElementById("saveOrderStatus").addEventListener("click", () => {
  const newStatus = document.getElementById("updateOrderStatus").value;

  // Restore stock when an order is cancelled
  if (
    newStatus === "Cancelled" &&
    order.status !== "Cancelled" &&
    !order.stockRestored
  ) {
    const restored = restoreOrderStock(order);

    if (!restored) return;
  }

  order.status = newStatus;

  saveOrders();
  renderOrders();
  orderModal.classList.remove("active");

  showToast("Order status updated.");
});

    document.getElementById("deleteOrder").addEventListener("click", () => {
      const confirmed = window.confirm("Are you sure you want to delete this order?");

      if (!confirmed) return;

      orders = orders.filter(item => item.reference !== reference);

      saveOrders();
      renderOrders();
      orderModal.classList.remove("active");

      showToast("Order deleted.");
    });
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  orderSearch.addEventListener("input", renderOrders);
  orderFilter.addEventListener("change", renderOrders);

  document.getElementById("refreshOrders").addEventListener("click", () => {
    orders = JSON.parse(localStorage.getItem("noireOrders") || "[]");
    renderOrders();
    showToast("Orders refreshed.");
  });

  document.getElementById("closeOrderModal").addEventListener("click", () => {
    orderModal.classList.remove("active");
  });

  orderModal.addEventListener("click", event => {
    if (event.target === orderModal) {
      orderModal.classList.remove("active");
    }
  });

  document.getElementById("ordersDate").textContent =
    new Date().toLocaleDateString("en-NG", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  renderOrders();
});
