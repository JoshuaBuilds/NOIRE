
const productForm = document.getElementById("productForm");
const productList = document.getElementById("adminProductList");

function saveCatalogue() {
  localStorage.setItem("noireProducts", JSON.stringify(products));
}

function adminMessage(message) {
  const toast = document.getElementById("adminToast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.adminToastTimer);

  window.adminToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function updateStats() {
  document.getElementById("totalProducts").textContent =
    products.length;

  document.getElementById("inStockProducts").textContent =
    products.filter(p => (p.stock ?? 0) > 0).length;

  document.getElementById("lowStockProducts").textContent =
    products.filter(p => (p.stock ?? 0) > 0 && p.stock <= 5).length;

  document.getElementById("outStockProducts").textContent =
    products.filter(p => (p.stock ?? 0) === 0).length;
}

function renderAdminProducts() {
  const search = document.getElementById("adminSearch")
    .value.toLowerCase();

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search)
  );

  productList.innerHTML = filtered.map(product => `
    <tr>
      <td>
        <div class="admin-product-cell">
          <img src="${product.images[0]}" alt="${product.name}">
          <span>${product.name}</span>
        </div>
      </td>

      <td>${"₦" + product.price.toLocaleString("en-NG")}</td>

      <td>${product.category}</td>

      <td>
        <span class="stock-label ${
          (product.stock ?? 0) === 0
            ? "stock-out"
            : product.stock <= 5
              ? "stock-low"
              : "stock-good"
        }">
          ${product.stock ?? 0}
        </span>
      </td>

      <td>
        <div class="admin-actions">
          <button data-edit="${product.id}">EDIT</button>
          <button data-delete="${product.id}">DELETE</button>
        </div>
      </td>
    </tr>
  `).join("");

  if (!filtered.length) {
    productList.innerHTML = `
      <tr>
        <td colspan="5">No matching products found.</td>
      </tr>
    `;
  }

  updateStats();
}

productForm.addEventListener("submit", event => {
  event.preventDefault();

  const id = document.getElementById("editId").value;

  const name = document.getElementById("productName").value.trim();
  const price = Number(document.getElementById("productPrice").value);
  const category = document.getElementById("productCategory").value;
  const stock = Number(document.getElementById("productStock").value);
  const image = document.getElementById("productImage").value.trim();
  const secondImage = document.getElementById("secondImage").value.trim();
  const description = document.getElementById("productDescription").value.trim();

  const sizes = document.getElementById("productSizes").value
    .split(",").map(v => v.trim()).filter(Boolean);

  const colors = document.getElementById("productColors").value
    .split(",").map(v => v.trim()).filter(Boolean);

  const tag = document.getElementById("productTag").value;

  if (
    !name || !image || !description ||
    !category || !sizes.length || !colors.length ||
    !Number.isFinite(price) || price <= 0 ||
    !Number.isInteger(stock) || stock < 0
  ) {
    adminMessage("Please check all product information.");
    return;
  }

  const productData = {
    id: id ? Number(id) : Math.max(0, ...products.map(p => p.id)) + 1,
    name,
    price,
    category,
    stock,
    tag,
    description,
    sizes,
    colors,
    images: secondImage ? [image, secondImage] : [image]
  };

  if (id) {
    const index = products.findIndex(p => p.id === Number(id));

    if (index !== -1) {
      products[index] = productData;
    }

    adminMessage("Product updated successfully!");
  } else {
    products.push(productData);
    adminMessage("New product added successfully!");
  }

  saveCatalogue();
  resetForm();
  renderAdminProducts();
});

function editProduct(id) {
  const product = products.find(p => p.id === id);

  if (!product) return;

  document.getElementById("editId").value = product.id;
  document.getElementById("productName").value = product.name;
  document.getElementById("productPrice").value = product.price;
  document.getElementById("productCategory").value = product.category;
  document.getElementById("productStock").value = product.stock ?? 0;
  document.getElementById("productImage").value = product.images[0];
  document.getElementById("secondImage").value = product.images[1] || "";
  document.getElementById("productDescription").value = product.description;
  document.getElementById("productSizes").value = product.sizes.join(", ");
  document.getElementById("productColors").value = product.colors.join(", ");
  document.getElementById("productTag").value = product.tag;

  document.getElementById("formHeading").textContent = "Edit product";
  document.getElementById("saveProduct").textContent = "UPDATE PRODUCT ↗";

  document.getElementById("productForm").scrollIntoView({
    behavior: "smooth"
  });
}

function deleteProduct(id) {
  const product = products.find(p => p.id === id);

  if (!product) return;

  const confirmed = confirm(
    `Are you sure you want to delete ${product.name}?`
  );

  if (!confirmed) return;

  const index = products.findIndex(p => p.id === id);

  products.splice(index, 1);

  // Also remove this product from the local wishlist and cart.
  const wishlist = JSON.parse(
    localStorage.getItem("noireWishlist") || "[]"
  );

  localStorage.setItem(
    "noireWishlist",
    JSON.stringify(wishlist.filter(item => item !== id))
  );

  const cart = JSON.parse(
    localStorage.getItem("noireCart") || "[]"
  );

  localStorage.setItem(
    "noireCart",
    JSON.stringify(cart.filter(item => item.id !== id))
  );

  saveCatalogue();
  renderAdminProducts();

  adminMessage("Product deleted.");
}

function resetForm() {
  productForm.reset();

  document.getElementById("editId").value = "";
  document.getElementById("productStock").value = 10;
  document.getElementById("formHeading").textContent = "Add a new product";
  document.getElementById("saveProduct").textContent = "SAVE PRODUCT ↗";
}

productList.addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");

  if (editButton) {
    editProduct(Number(editButton.dataset.edit));
  }

  if (deleteButton) {
    deleteProduct(Number(deleteButton.dataset.delete));
  }
});

document.getElementById("cancelEdit").addEventListener("click", resetForm);

document.getElementById("adminSearch").addEventListener("input", renderAdminProducts);

renderAdminProducts();
