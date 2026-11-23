/** Cart and simulated checkout; no payment or personal data collected. */
import { getProductsByIds } from "./api.js";
import { calculateCart } from "./cart-utils.js";
import { loadPage } from "./page-loader.js";
import { getCart, setQuantity, clearCart, pruneMissingCartProducts, MAX_CART_QUANTITY } from "./storage.js";
import { initLayout, showStatus, $, formatPrice, escapeHTML, imageUrl, productUrl, formatCategory } from "./ui.js";
initLayout();
let products = [];
let purchased = false;

function render() {
  const rows = getCart().map(item => ({ item, product: products.find(p => p.id === item.id) }))
    .filter(({ product }) => Boolean(product));
  const { count, total } = calculateCart(rows);
  $("#cart-empty").hidden = rows.length > 0 || purchased;
  $("#order-summary").hidden = rows.length === 0;
  $("#cart-items").innerHTML = rows.map(({ item, product }) => `<article class="cart-item">
    <img src="${escapeHTML(imageUrl(product))}" alt="${escapeHTML(product.title)}" loading="lazy">
    <div class="cart-item-body">
      <a href="${productUrl(product.id)}"><h3>${escapeHTML(product.title)}</h3></a>
      <span class="small-muted">${escapeHTML(formatCategory(product.category))}</span>
      <strong>${formatPrice(product.price)}</strong>
      <div class="quantity" role="group" aria-label="Quantity controls for ${escapeHTML(product.title)}">
        <button type="button" data-quantity-id="${product.id}" data-delta="-1" aria-label="Decrease quantity of ${escapeHTML(product.title)}">−</button>
        <output aria-label="Quantity for ${escapeHTML(product.title)}">${item.quantity}</output>
        <button type="button" data-quantity-id="${product.id}" data-delta="1" ${item.quantity >= MAX_CART_QUANTITY ? "disabled" : ""} aria-label="Increase quantity of ${escapeHTML(product.title)}">+</button>
        <button class="remove-item" type="button" data-remove-id="${product.id}" aria-label="Remove ${escapeHTML(product.title)}">Remove</button>
      </div>
    </div><strong>${formatPrice(Number(product.price) * item.quantity)}</strong>
  </article>`).join("");
  $("#cart-count-detail").textContent = count;
  $("#cart-total").textContent = formatPrice(total);
}

$("#cart-items").addEventListener("click", event => {
  const button = event.target.closest("[data-quantity-id], [data-remove-id]");
  if (!button) return;
  const id = Number(button.dataset.quantityId || button.dataset.removeId);
  const item = getCart().find(entry => entry.id === id);
  if (!item) return;
  try {
    setQuantity(id, button.dataset.removeId ? 0 : item.quantity + Number(button.dataset.delta));
    purchased = false;
    // The storage event owns rendering. Restore focus after DOM replacement.
    const selector = button.dataset.removeId
      ? "[data-quantity-id], [data-remove-id]"
      : `[data-quantity-id="${id}"][data-delta="${button.dataset.delta}"]`;
    const nextButton = $("#cart-items").querySelector(selector);
    const fallbackButton = $("#cart-items").querySelector(`[data-quantity-id="${id}"][data-delta="-1"]`);
    const focusTarget = nextButton?.disabled ? fallbackButton : nextButton;
    (focusTarget || $("#checkout")).focus({ preventScroll: true });
    $("#cart-announcement").textContent = `Quantity ${button.dataset.removeId ? "removed" : "updated to " + (getCart().find(entry => entry.id === id)?.quantity || 0)}.`;
  } catch (error) { showStatus("#cart-status", error.message, "error"); }
});
$("#checkout").addEventListener("click", () => {
  if (!getCart().length || !products.length) return;
  try {
    purchased = true;
    clearCart();
    // technest:changed event renders the cleared cart.
    const confirmation = $("#order-confirmation");
    confirmation.hidden = false;
    confirmation.innerHTML = `<div class="success-panel"><h2>✓ Thank you for your order!</h2>
      <p>Your demo order is complete. No payment has been processed and no personal information was collected.</p>
      <a href="products.html" class="button primary">Keep exploring →</a></div>`;
    confirmation.scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (error) { showStatus("#cart-status", error.message, "error"); }
});
window.addEventListener("technest:changed", () => {
  if (purchased && getCart().length) {
    purchased = false;
    $("#order-confirmation").hidden = true;
  }
  render();
});
async function loadCart() {
  await loadPage({
    status: "#cart-status", retry: "#cart-retry", busy: "#cart-items",
    message: "Loading cart products...", errorPrefix: "Unable to load your cart",
    load: () => getProductsByIds(getCart().map(item => item.id)),
    onSuccess(result) {
      products = result;
      pruneMissingCartProducts(products.map(product => product.id));
      render();
    },
  });
}
$("#cart-retry").addEventListener("click", loadCart);
await loadCart();
