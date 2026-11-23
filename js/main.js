/** Homepage: showcase one or two picks from each electronics category. */
import { getProducts } from "./api.js";
import { getFavorites } from "./storage.js";
import { selectFeatured } from "./catalogue-utils.js";
import { initLayout, productCard, $ } from "./ui.js";
import { loadPage } from "./page-loader.js";

initLayout();

async function loadFeatured() {
  await loadPage({
    status: "#featured-status", retry: "#featured-retry", busy: "#featured-products",
    message: "Loading featured electronics...", errorPrefix: "Could not load featured products",
    load: getProducts,
    onSuccess(products) {
      const featured = selectFeatured(products);
      const favorites = new Set(getFavorites());
      $("#featured-products").innerHTML = featured.map(product => productCard(product, favorites)).join("");
      return featured.length ? "" : "No featured products are available.";
    },
  });
}
$("#featured-retry").addEventListener("click", loadFeatured);
await loadFeatured();
