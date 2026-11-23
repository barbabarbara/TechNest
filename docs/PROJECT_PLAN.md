# TechNest — Project Plan and Implementation Overview

**Project:** TechNest electronics e-commerce prototype  
**Repository:** https://github.com/barbabarbara/TechNest  
**Team:** Three-person JavaScript course project  
**Submission deadline:** 24 November 2026 at 23:59  
**Oral presentation:** 25 November 2026  
**Status:** Implementation and automated tests completed; final browser review and integration confirmation outstanding.

## 1. Purpose

Build a responsive, multi-page electronics website with **HTML, CSS and vanilla JavaScript** to demonstrate API integration, DOM manipulation, asynchronous requests, CRUD operations, browser storage, accessibility-oriented design and Git collaboration.

The result is an **educational prototype**, not a production commerce system.

## 2. Deliverables and scope

| Deliverable | Implementation |
| --- | --- |
| Homepage | Product highlights and navigation |
| Catalogue | Search, category filtering, sorting, add-to-cart and favorites |
| Product details | Selected product information and shopping actions |
| Favorites | Browser-persistent saved items and empty state |
| Cart and checkout | Quantity adjustment, removal, totals and simulated purchase |
| Admin | Create, edit, delete and reset demonstration products |
| API | DummyJSON read plus simulated create/update/delete |
| Reliability | Load/error/retry feedback, timeout and response caching |
| Quality | Automated tests and a browser acceptance checklist |

**Excluded:** real checkout/payment, order submission, authentication, customer accounts, shared database, server-side stock tracking and production deployment.

## 3. Responsibilities and collaboration

| Team member | Primary feature ownership |
| --- | --- |
| AM | Homepage, navigation, catalogue, search/filter/sort, responsive CSS |
| Isabelle | Product details, favorites, cart, checkout |
| Integration coordinator | API layer, admin CRUD, local persistence overlay, integration and tests |

Everyone reviews the final implementation and should be able to demonstrate their feature area. Some code has been refactored during integration, so individual contributions should be confirmed using Git history rather than inferred from filenames.

**Git workflow:** feature branch → push → pull request targeting `main` → review → tests → merge according to branch protection requirements. Known feature branch names include `feature/frontend-catalogue`, `feature/cart-favourites` and `feature/api-crud`.

## 4. Design approach

- Premium, minimalist electronics-store aesthetic.
- Cloud-white and light-neutral surfaces, graphite text, restrained blue accents and the team's green TechNest identity.
- Consistent spacing, reusable buttons/cards and clearly labeled forms.
- Responsive desktop, tablet and mobile layouts.
- Semantic HTML, keyboard interaction, visible focus indicators and status messages.

Appearance, contrast, keyboard flow and mobile behavior require final manual inspection before submission.

## 5. Current source structure

```text
TechNest/
├── index.html
├── pages/
│   ├── products.html
│   ├── product.html
│   ├── favorites.html
│   ├── cart.html
│   └── admin.html
├── css/
│   ├── style.css
│   ├── components.css
│   ├── responsive.css
│   └── admin.css
├── js/
│   ├── api.js
│   ├── storage.js
│   ├── ui.js
│   ├── page-loader.js
│   ├── catalogue-utils.js
│   ├── cart-utils.js
│   ├── main.js
│   ├── products.js
│   ├── product.js
│   ├── favorites.js
│   ├── cart.js
│   └── admin.js
├── assets/
│   ├── icons/favicon.ico
│   └── images/
├── scripts/serve.mjs
├── tests/
│   ├── helpers/browser-mock.js
│   └── *.test.js
├── docs/
│   ├── ASSIGNMENT.md
│   ├── PROJECT_PLAN.md
│   ├── API_INTEGRATION.md
│   ├── TASKS.md
│   └── ACCEPTANCE_CHECKLIST.md
├── README.md
├── package.json
├── .gitignore
└── .fallowrc.json
```

## 6. Application architecture

The application uses native JavaScript **ES modules** to separate data access, local persistence, shared UI components and page-specific DOM behavior.

| Layer | Modules | Description |
| --- | --- | --- |
| API | `api.js` | Four electronics categories, product-by-ID requests, simulated CRUD, timeout, caching |
| Local state | `storage.js` | Cart, favorites, product overrides, local ID allocation, cross-tab storage event |
| Shared UI | `ui.js` | Navigation/footer, product cards, formatting, notifications and badges |
| Shared helpers | `page-loader.js`, `catalogue-utils.js`, `cart-utils.js` | Loading state, catalogue selection, testable cart calculations |
| Page controllers | `main.js`, `products.js`, `product.js`, `favorites.js`, `cart.js`, `admin.js` | Page interaction and rendering |
| Local server | `scripts/serve.mjs` | Serve ES modules over HTTP during development |
| Tests | `tests/*.test.js` | Node.js tests for application logic and regressions |

The site has six HTML pages, with a shared JavaScript-generated header and footer.

## 7. API and local data strategy

**Supported categories:** `smartphones`, `laptops`, `tablets`, `mobile-accessories`.

- `GET /products/category/{slug}?limit=0&select=...` loads catalogue items in parallel.
- `GET /products/{id}?select=...` loads a single existing product when needed.
- `POST /products/add`, `PUT /products/{id}` and `DELETE /products/{id}` demonstrate CRUD requests; DummyJSON does **not** persist these changes.
- Product overrides in LocalStorage make browser-local changes visible when navigating between pages.
- Locally created products use IDs starting at 1,000,001. Their ID counter persists across resets.
- Reset restores original API records and removes cart/favorite references only to discarded locally created records.
- A five-minute SessionStorage catalogue cache and reuse of simultaneous requests reduce repeated downloads; requests time out after ten seconds.

**Important limitation:** This is not multi-user persistence, authentication or a real inventory database.

For a more precise endpoint and storage breakdown, see [API_INTEGRATION.md](API_INTEGRATION.md).

## 8. Cart, favorites and checkout

- Favorites and cart survive page refresh through LocalStorage.
- Adding the same product repeatedly increases its quantity (maximum 99).
- Changing quantity preserves the item's position in the cart.
- Totals are calculated in a reusable module rather than only inside DOM rendering.
- Checkout displays a demo confirmation and clears the cart; it does not submit an order or collect payment details.

## 9. Reliability, performance and accessibility

**Implemented in code:**

- Loading/error feedback and retry controls for remote page data.
- User-friendly API errors and ten-second request timeout.
- In-flight request sharing and SessionStorage catalogue caching.
- Debounced catalogue search (approximately 180 ms).
- Keyboard operability, focus styles, accessible naming and quantity update announcements in selected views.
- Responsive CSS and reduced-motion handling.

**Not yet certified:** Complete WCAG 2.2 AA conformance, assistive-technology behavior, responsive layout across devices and live network failure behavior must be checked manually.

## 10. Testing and acceptance criteria

The application uses Node's built-in test runner (no third-party npm packages).

```bash
npm test
npm run check
npm start
```

**Verified on the submitted project snapshot, 23 November 2026:** `npm test` reported **30 passing tests and no failures**. This confirms unit/regression checks only, not full browser acceptance.

Before delivery, the group must complete the steps in [ACCEPTANCE_CHECKLIST.md](ACCEPTANCE_CHECKLIST.md), including mobile layout, keyboard navigation, search/filter combinations, cart persistence, CRUD requests in DevTools Network, error handling, and a clean browser Console.

## 11. Delivery checklist

- [x] Six HTML pages and a working ES-module structure implemented.
- [x] DummyJSON catalogue and simulated CRUD implemented.
- [x] Favorites, cart, checkout and LocalStorage persistence implemented.
- [x] Automated unit and regression tests added; 30 tests passing for uploaded snapshot.
- [ ] Run `npm run check` on the **final committed revision**.
- [ ] Complete manual desktop, tablet, mobile and keyboard testing.
- [ ] Confirm create/update/delete and reset behavior with Network and Application panels.
- [ ] Review README and documentation for the final branch.
- [ ] Confirm team members' contributions and review final pull request.
- [ ] Merge to the correct branch, subject to GitHub protection rules.
- [ ] Prepare and rehearse the 25 November 2026 presentation.
- [ ] Submit before the 24 November 2026 deadline.

## 12. Key risks

| Risk | Mitigation |
| --- | --- |
| DummyJSON does not save mutations | LocalStorage overlay; clearly label as demo |
| External API or image service unavailable | Error messages and retry controls; check failure states |
| Browser storage erased | Document that local data is not a shared database |
| Team merges overwrite recent changes | Code review, feature branches, tested pull request |
| Accessibility or responsive regressions | Manual acceptance tests across devices and input methods |
| Checkout mistaken for real payment | State that transactions are simulated |

## 13. Completion criteria

The project is ready for course submission when the final Git revision passes automated checks, the group completes manual acceptance testing, all required assignment features are demonstrable, and contributors approve the integrated result.
