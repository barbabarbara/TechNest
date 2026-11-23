/** Persistent favorites page, shared with all product cards. */
import { getProducts } from "./api.js";
import { getFavorites } from "./storage.js";
import { initLayout, productCard, $ } from "./ui.js";
import { loadPage } from "./page-loader.js";
initLayout();
let products = [];
function render() {
  const favoriteIds = new Set(getFavorites());
  const favoriteProducts = products.filter(product => favoriteIds.has(product.id));
  $("#favorites-grid").innerHTML = favoriteProducts.map(product => productCard(product, favoriteIds)).join("");
  $("#favorites-empty").hidden = favoriteProducts.length > 0;
}
window.addEventListener("technest:changed", render);
async function loadFavorites() {
  await loadPage({
    status: "#favorites-status", retry: "#favorites-retry", busy: "#favorites-grid",
    message: "Loading saved products...", errorPrefix: "Unable to load favorites",
    load: getProducts,
    onSuccess(result) { products = result; render(); },
  });
}
$("#favorites-retry").addEventListener("click", loadFavorites);
await loadFavorites();
