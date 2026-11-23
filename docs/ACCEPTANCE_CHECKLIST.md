# TechNest — Manual Acceptance Test Checklist

**Purpose:** Record checks that automated Node.js tests cannot reliably confirm. Complete on the final version intended for submission.


## A. Setup and navigation

- [ ] Run `npm run check`; record passing/failing test counts.
- [ ] Run `npm start`; verify **http://localhost:5500/** loads.
- [ ] Navigate between Home, Products, Product details, Favorites, Cart and Admin.
- [ ] Verify active navigation, page titles, logo, favicon and footer.
- [ ] Check there are no uncaught errors in the browser Console.

## B. Catalogue and product details

- [ ] Load the catalogue successfully; verify product images, names and prices.
- [ ] Search for a known product and verify results.
- [ ] Select each category: Smartphones, Laptops, Tablets, Mobile accessories.
- [ ] Combine search + category + price ascending/descending or name sorting.
- [ ] Search for text with no matches; confirm a useful empty state.
- [ ] Use **Clear filters** and verify default values return.
- [ ] Open product details and verify correct product ID, image, price and category.
- [ ] Confirm products with long names and different image dimensions do not overlap text.

## C. Favorites and cart

- [ ] Favorite a product; verify icon state, badge and Favorites page.
- [ ] Refresh the browser; verify the favorite persists; remove it.
- [ ] Add the same product twice; verify quantity **2**, not removal.
- [ ] Increase/decrease quantity; verify position, subtotal and total.
- [ ] Remove an item and verify cart badge and empty state.
- [ ] With the keyboard only, press cart `+` and `−`; verify focus is retained in a sensible location.
- [ ] If a screen reader is available, check quantity announcements.
- [ ] Complete demo checkout; verify confirmation and cleared cart; no real payment data requested.

## D. Admin and CRUD

- [ ] Create a new product; confirm POST `/products/add` in Network.
- [ ] Confirm its category and detail page are correct after refresh.
- [ ] Edit an original product; confirm PUT `/products/{id}` and local persistence.
- [ ] Delete an original product; confirm DELETE `/products/{id}` and local removal.
- [ ] Edit/delete a locally created product; confirm no invalid server endpoint is called.
- [ ] Add a locally created product to cart/favorites, reset changes, and verify its references are removed.
- [ ] Confirm Reset restores original API products and retains unrelated cart/favorite items.
- [ ] Create another local product after reset; verify its ID does not reuse the old ID.

## E. API errors and storage

- [ ] In DevTools, simulate offline mode and check visible error/retry feedback.
- [ ] Restore the connection and click retry; verify recovery.
- [ ] Check LocalStorage for cart/favorites/overrides, and SessionStorage for catalogue cache.
- [ ] Verify changes in one tab are reflected in another tab of the same origin.
- [ ] Confirm newly created products do **not** appear in another browser/device (expected limitation).

## F. Responsive design and accessibility

- [ ] Test approximately **375–390 px**, **768 px**, and **1440 px** widths.
- [ ] Check 200% browser zoom and no missing critical controls or horizontal overflow.
- [ ] Open/close the mobile menu with keyboard and pointer.
- [ ] Use Tab and Shift+Tab through interactive controls; focus indicators must be visible.
- [ ] Check form labels, buttons, error/status announcements and alt text.
- [ ] Check text contrast and OS reduced-motion setting.
- [ ] Check network/offline and empty states for comprehensible language.

## G. Team sign-off

- [ ] AM reviewed frontend and catalogue behavior.
- [ ] Isabelle reviewed product details, favorites and checkout.
- [ ] Integration coordinator reviewed admin, API, persistence and automated tests.
- [ ] Final pull request and changed files reviewed before merge.
- [ ] Presentation demo and repository link verified.

**Notes / defects discovered:**



**Acceptance decision:** ☐ Pass  ☐ Pass with documented limitations  ☐ Needs fixes
