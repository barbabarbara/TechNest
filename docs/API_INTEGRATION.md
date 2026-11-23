# TechNest — API Integration and Browser Persistence

This document describes the implementation present in the November 2026 TechNest project, not a planned backend.

## 1. Endpoint overview

**Base URL:** `https://dummyjson.com/products`

| Purpose | Method | Relative endpoint |
| --- | --- | --- |
| List category products | GET | `/category/{category}?limit=0&select={fields}` |
| Get one product | GET | `/{id}?select={fields}` |
| Create demo product | POST | `/add` |
| Update original product | PUT | `/{id}` |
| Delete original product | DELETE | `/{id}` |

`{category}` is one of `smartphones`, `laptops`, `tablets` or `mobile-accessories`.

The selected fields are: `id,title,description,category,price,stock,brand,rating,thumbnail,images`.

## 2. Fetching and caching

- The four category requests run in parallel through `Promise.all()`.
- Concurrent full-catalogue requests share one in-flight promise.
- Concurrent detail requests for the same ID share one in-flight request.
- An in-memory catalogue is reused within the page, and `sessionStorage` stores a five-minute cache under `technest-products-cache-v1` across page navigation in the same tab.
- The API request wrapper uses `AbortController` to enforce a ten-second timeout.
- HTTP errors and network failures are mapped to readable UI messages.
- Product details and cart pages request only the products they need where possible.

## 3. Read, create, update, delete

DummyJSON supports demonstration requests but **does not persist POST/PUT/DELETE results**.

1. **Read:** `getProducts()` combines original category products with the saved local overlay. `getProduct(id)` can resolve either a server-backed product or a locally created one.
2. **Create:** Admin sends `POST /products/add`. After success, TechNest allocates a new local ID and saves the product in the `created` override list.
3. **Update:** An original product triggers `PUT /products/{id}` and saves edited fields in `updated`. Locally created products are edited directly in storage and do not use a nonexistent API product endpoint.
4. **Delete:** An original product triggers `DELETE /products/{id}` and is recorded in `deleted`. A locally created product is removed from `created` without a server request. Matching cart/favorite references are removed.
5. **Reset:** Admin clears the local `created`, `updated` and `deleted` overrides, restoring the original API catalogue. Cart/favorite entries pointing to discarded created products are removed; unrelated entries remain.

The overlay is **browser-local**, not a shared group database, and the Admin page is not authenticated.

## 4. Browser state

### LocalStorage

- `technest-store-v2`: state containing `favorites`, `cart`, `overrides.created`, `overrides.updated`, and `overrides.deleted`.
- `technest-next-local-id-v1`: increasing product ID counter. Local IDs start at **1,000,001** and are not reused after reset.

Cart quantities are capped at **99** per product. An in-memory parsed-state cache reduces repeated JSON parsing; the browser's `storage` event signals other tabs to refresh affected UI.

### SessionStorage

- `technest-products-cache-v1`: original catalogue response plus a timestamp. Cache expires after **five minutes**.

SessionStorage is separate from the user's editable product overrides and may be cleared without losing the saved cart or favorites.

## 5. Demonstration in the browser

1. Open Chrome DevTools → **Network** and filter by **Fetch/XHR**.
2. Load the catalogue; verify category GET requests and product fields. Reload or switch pages to observe caching.
3. Create an Admin product; verify `POST /products/add` and find the browser-local product in the catalogue.
4. Edit an original product; verify `PUT /products/{id}` and confirm the change survives reload in the same browser.
5. Delete an original product; verify `DELETE /products/{id}` and confirm it is hidden locally.
6. Reset local changes; confirm original API products return and local-only records disappear.
7. Verify the cart and favorites no longer reference deleted/reset local products.

**Caution:** Cached reads will not always produce a visible network request. The Network panel should be checked with cache behavior in mind.

## 6. Limitations

- No permanent backend writes, server-side user accounts or multi-user synchronization.
- No real checkout, payment, order submission or authorization.
- Browser-local changes may be lost if site storage is cleared or a different browser/device is used.
- External API availability is outside the project's control.

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for architecture and [ACCEPTANCE_CHECKLIST.md](ACCEPTANCE_CHECKLIST.md) for manual tests.
