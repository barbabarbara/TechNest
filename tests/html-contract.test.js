import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const file = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("every page defines its root path and a toast target", () => {
  for (const name of ["index.html", "pages/products.html", "pages/product.html", "pages/favorites.html", "pages/cart.html", "pages/admin.html"]) {
    const html = file(`../${name}`);
    assert.match(html, /data-root="(?:\.\/|\.\.\/)"/);
    assert.match(html, /id="toast"/);
  }
});
test("shared UI selectors match real DOM elements", () => {
  const ui = file("../js/ui.js");
  const admin = file("../js/admin.js");
  assert.match(ui, /dataset\.root\s*\|\|/);
  assert.match(ui, /\$\("#toast"\)/);
  assert.match(admin, /\$?\(?"#admin-feedback"/);
  assert.match(file("../pages/admin.html"), /id="admin-feedback"/);
});
