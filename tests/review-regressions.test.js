import test from "node:test";
import assert from "node:assert/strict";
import { filterProducts } from "../js/catalogue-utils.js";
import { calculateCart } from "../js/cart-utils.js";

import { installBrowserMocks } from "./helpers/browser-mock.js";
const memory = installBrowserMocks();
const storage = await import("../js/storage.js");

function clean() { memory.clear(); }
test("changing quantity preserves the order of cart items", () => {
  clean();
  [1, 2, 3].forEach(id => storage.addToCart(id));
  storage.setQuantity(1, 4);
  assert.deepEqual(storage.getCart(), [
    { id: 1, quantity: 4 }, { id: 2, quantity: 1 }, { id: 3, quantity: 1 },
  ]);
});
test("reset removes locally-created product references, retaining real favorites", () => {
  clean();
  storage.saveOverrides({
    created: [{ id: 1000001, title: "Demo" }], updated: {}, deleted: [],
  });
  storage.addToCart(1000001);
  storage.addToCart(14);
  storage.toggleFavorite(1000001);
  storage.toggleFavorite(14);
  storage.resetOverrides();
  assert.deepEqual(storage.getCart(), [{ id: 14, quantity: 1 }]);
  assert.deepEqual(storage.getFavorites(), [14]);
});
test("locally created product IDs do not repeat after reset", () => {
  clean();
  const first = storage.nextLocalProductId();
  storage.resetOverrides();
  const second = storage.nextLocalProductId();
  assert.ok(second > first);
});
test("stale cart IDs can be pruned without deleting unrelated favorites", () => {
  clean();
  storage.addToCart(1); storage.addToCart(2);
  storage.toggleFavorite(1); storage.toggleFavorite(2);
  storage.pruneMissingCartProducts([2]);
  assert.deepEqual(storage.getCart(), [{ id: 2, quantity: 1 }]);
  assert.deepEqual(storage.getFavorites(), [1, 2]);
});
test("missing titles don't crash name sorting", () => {
  const items = [{ id: 1 }, { id: 2, title: "Adapter" }];
  assert.doesNotThrow(() => filterProducts(items, { sort: "name" }));
});
test("cart total and item count are pure/testable", () => {
  const result = calculateCart([
    { item: { quantity: 2 }, product: { price: 19.99 } },
    { item: { quantity: 3 }, product: { price: 10 } },
  ]);
  assert.equal(result.count, 5);
  assert.ok(Math.abs(result.total - 69.98) < 0.001);
});
