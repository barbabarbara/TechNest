/** Combined catalogue search, category filters and price sorting. */
import { getProducts, CATEGORIES } from "./api.js";
import { initLayout, productCard, $ } from "./ui.js";
import { getFavorites } from "./storage.js";
import { filterProducts } from "./catalogue-utils.js";
import { loadPage } from "./page-loader.js";
initLayout();
let products = [];
const search = $("#search");
const category = $("#category");
const sort = $("#sort");

function render() {
  const filteredProducts = filterProducts(products, {
    query: search.value,
    category: category.value,
    sort: sort.value,
  });
  const favoriteIds = new Set(getFavorites());
  $("#result-count").textContent = `(${filteredProducts.length})`;
  $("#product-grid").innerHTML = filteredProducts.map(product => productCard(product, favoriteIds)).join("");
  $("#empty-results").hidden = filteredProducts.length > 0;
}

let searchTimer;
search.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(render, 180);
});
category.addEventListener("change", render);
sort.addEventListener("change", render);
$("#reset-filters").addEventListener("click", () => {
  search.value = ""; category.value = "all"; sort.value = "featured"; render();
});
const initialCategory = new URLSearchParams(location.search).get("category");
if (CATEGORIES.includes(initialCategory)) category.value = initialCategory;
async function loadProducts() {
  search.disabled = category.disabled = sort.disabled = true;
  try {
    await loadPage({
      status: "#products-status", retry: "#products-retry", busy: "#product-grid",
      message: "Loading electronics...", errorPrefix: "Products could not be loaded",
      load: getProducts,
      onSuccess(result) { products = result; render(); },
    });
  } finally { search.disabled = category.disabled = sort.disabled = false; }
}
$("#products-retry").addEventListener("click", loadProducts);
await loadProducts();
