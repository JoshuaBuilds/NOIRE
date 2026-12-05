
const products = [
  {
    id: 1,
    name: "Classic Streetwear Jacket",
    price: 45000,
    category: "Men",
    tag: "BESTSELLER",
    description: "A versatile streetwear jacket designed to bring confidence and character to your everyday wardrobe.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Brown"],
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900",
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900"
    ]
  },
  {
    id: 2,
    name: "Elegant Women's Outfit",
    price: 38000,
    category: "Women",
    tag: "NEW",
    description: "An elegant fashion piece for effortless everyday styling and special occasions.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Cream", "Brown"],
    images: [
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900",
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900"
    ]
  },
  {
    id: 3,
    name: "Premium Sneakers",
    price: 55000,
    category: "Shoes",
    tag: "POPULAR",
    description: "Contemporary sneakers that combine everyday versatility with a clean streetwear aesthetic.",
    sizes: ["39", "40", "41", "42", "43", "44"],
    colors: ["White", "Black"],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900"
    ]
  },
  {
    id: 4,
    name: "Luxury Wristwatch",
    price: 65000,
    category: "Accessories",
    tag: "EXCLUSIVE",
    description: "A refined accessory that completes your look with understated elegance.",
    sizes: ["One Size"],
    colors: ["Gold", "Silver", "Black"],
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=900"
    ]
  },
  {
    id: 5,
    name: "Urban Men's Shirt",
    price: 25000,
    category: "Men",
    tag: "NEW",
    description: "A versatile shirt designed for smart casual outfits and everyday wear.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Black", "Blue"],
    images: [
      "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?w=900",
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900"
    ]
  },
  {
    id: 6,
    name: "Women's Fashion Dress",
    price: 42000,
    category: "Women",
    tag: "TRENDING",
    description: "A statement dress with a timeless silhouette and a polished finish.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Red", "Cream"],
    images: [
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=900",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900"
    ]
  },
  {
    id: 7,
    name: "Minimalist Sneakers",
    price: 48000,
    category: "Shoes",
    tag: "POPULAR",
    description: "Minimal sneakers made for effortless styling and comfortable everyday wear.",
    sizes: ["39", "40", "41", "42", "43", "44"],
    colors: ["White", "Black"],
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900",
      "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=900"
    ]
  },
  {
    id: 8,
    name: "Designer Sunglasses",
    price: 18000,
    category: "Accessories",
    tag: "NEW",
    description: "A distinctive finishing touch for your everyday fashion collection.",
    sizes: ["One Size"],
    colors: ["Black", "Brown"],
    images: [
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900"
    ]
  }
];

// Load locally saved catalogue changes
const savedCatalog = localStorage.getItem("noireProducts");

if (savedCatalog) {
  try {
    const savedProducts = JSON.parse(savedCatalog);
    if (Array.isArray(savedProducts)) {
      products.splice(0, products.length, ...savedProducts);
    }
  } catch (error) {
    console.error("Could not load saved catalogue:", error);
  }
}
products.forEach(product => {
  if (!Number.isInteger(product.stock)) {
    product.stock = 10;
  }
});
// ==============================
// CUSTOMER REVIEW STAR SELECTION
// ==============================

let selectedRating = 0;

const ratingButtons = document.querySelectorAll(
    "#ratingInput button"
);

ratingButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedRating = Number(button.dataset.rating);

        ratingButtons.forEach(star => {
            const starRating = Number(star.dataset.rating);

            star.classList.toggle(
                "active",
                starRating <= selectedRating
            );
        });
    });
});
