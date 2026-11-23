# TechNest — Electronics E-commerce Website

TechNest is a responsive **electronics e-commerce prototype** built for a three-person JavaScript course project. It uses **HTML5, CSS3, vanilla JavaScript (ES modules)**, and the [DummyJSON Products API](https://dummyjson.com/docs/products).

Users can browse products, search, filter, sort, save favorites, manage a shopping cart, and complete a **simulated checkout**. A demonstration admin page supports product creation, editing, deletion, and resetting locally stored changes.

> **Educational prototype:** DummyJSON simulates product writes; there is no persistent server-side product database, protected admin account, real payment, or order processing.

## Quick start

**Requirements:** A modern browser, an internet connection for product data and remote images, and Node.js for the built-in local server and tests.

1. Open the project directory in VS Code or a terminal.
2. Start the local server:

   ```bash
   npm start
   ```

3. Open **http://localhost:5500/**.

You can use the VS Code **Live Server** extension instead. Avoid opening HTML files directly using `file://`, because the website uses ES modules.

**No `npm install` is needed:** `package.json` declares no external dependencies.

### Clone from GitHub

```bash
git clone git@github.com:barbabarbara/TechNest.git
cd TechNest
```

The default branch is `main`; use `git switch feature/api-crud` if you specifically need the integrated feature branch and it exists on the remote.

## Pages and main features

| Page | Features |
| --- | --- |
| `index.html` | Homepage, featured electronics and category links |
| `pages/products.html` | Catalogue, search, four-category filter, sorting, favorites and cart actions |
| `pages/product.html` | Individual product details and shopping controls |
| `pages/favorites.html` | Saved products, add/remove actions and empty state |
| `pages/cart.html` | Quantities, item removal, totals and simulated checkout |
| `pages/admin.html` | Simulated product CRUD and **Reset local changes** |

The supported DummyJSON categories are `smartphones`, `laptops`, `tablets` and `mobile-accessories`. The website uses English interface text and formats prices in USD.

## Technologies

- **HTML5:** semantic pages and accessible forms
- **CSS3:** shared components, responsive layouts and admin styling
- **JavaScript ES modules:** DOM manipulation, reusable functions and event handlers
- **Fetch API / async–await:** HTTP requests and asynchronous feedback
- **LocalStorage:** favorites, cart and local product overrides
- **SessionStorage:** five-minute catalogue response cache
- **Node.js:** zero-dependency development server and built-in test runner
- **Git/GitHub:** source control, feature branches and pull-request reviews

## Project structure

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
│       ├── technest-icon.png
│       ├── technest-logo.png
│       └── technest-wordmark.png
├── scripts/serve.mjs
├── tests/
│   ├── helpers/browser-mock.js
│   ├── api-request-behavior.test.js
│   ├── api.test.js
│   ├── catalogue-utils.test.js
│   ├── html-contract.test.js
│   ├── review-regressions.test.js
│   ├── storage.test.js
│   └── ui-utils.test.js
├── docs/
│   ├── ACCEPTANCE_CHECKLIST.md
│   ├── API_INTEGRATION.md
│   ├── ASSIGNMENT.md
│   ├── PROJECT_PLAN.md
│   └── TASKS.md
├── package.json
├── README.md
├── .gitignore
└── .fallowrc.json
```

## JavaScript architecture

| Module | Responsibility |
| --- | --- |
| `api.js` | DummyJSON requests, caching, timeout, in-flight request sharing, local product overlay |
| `storage.js` | Browser state for favorites, cart, product overrides and local IDs |
| `ui.js` | Shared navigation, footer, product cards, price formatting, statuses and toast messages |
| `page-loader.js` | Reusable loading, error and retry state |
| `catalogue-utils.js` | Featured selection, searching, filtering and sorting |
| `cart-utils.js` | Testable cart count and total calculations |
| `main.js` / `products.js` | Homepage and product catalogue |
| `product.js` / `favorites.js` / `cart.js` | Product detail, favorites and shopping cart pages |
| `admin.js` | Local demonstration CRUD interface |

## API behavior and browser persistence

**Reading products:** TechNest requests the four electronics categories using `GET /products/category/{slug}?limit=0&select=...`. Requests run concurrently, reuse an in-flight catalogue request, have a ten-second timeout, and use a five-minute SessionStorage cache. Individual product details and cart entries can be fetched by ID without loading the full catalogue.

**Simulated changes:**

| Operation | API call | Result shown in TechNest |
| --- | --- | --- |
| Read | `GET /products/category/{slug}` or `GET /products/{id}` | Read original products and apply local overrides |
| Create | `POST /products/add` | Save a new browser-local product after the demo response |
| Update | `PUT /products/{id}` for original products | Save edited fields in browser storage |
| Delete | `DELETE /products/{id}` for original products | Hide the item in the browser catalogue |
| Reset | No mutation endpoint | Clear local overrides and restore the original catalogue |

Products created locally can be edited or removed without requesting a non-existent server record. Reset removes cart/favorite references to those locally created products while preserving unrelated saved items. The browser keeps a monotonically increasing local ID counter to avoid reusing IDs.

**Storage keys:** `technest-store-v2` (LocalStorage state), `technest-next-local-id-v1` (LocalStorage ID counter), and `technest-products-cache-v1` (SessionStorage cache).

See [API integration notes](docs/API_INTEGRATION.md) for details and limitations.

## Accessibility and interface behavior

The code includes semantic HTML, labeled form fields, keyboard-operable controls, visible focus indicators, image alternative text, skip links, `aria-pressed` favorites, status feedback, and reduced-motion styling. Cart quantity controls attempt to preserve keyboard focus after updates. This does **not** constitute a formal WCAG 2.2 AA certification; manual keyboard and assistive-technology testing is still required.

Temporary toast messages dismiss after approximately 3.5 seconds using `setTimeout()`. Search input is debounced for approximately 180 milliseconds.

Navigation and the footer are generated by JavaScript. The full interface therefore requires JavaScript to be enabled.

## Tests and quality checks

Run the automated test suite:

```bash
npm test
```

Run JavaScript syntax checks and the same test suite:

```bash
npm run check
```

**Verification on the uploaded project snapshot (23 November 2026): 30 tests passed, 0 failed.** Tests cover API behavior, storage, cart operations and totals, catalogue utilities, HTML/UI contracts, and regression scenarios. Passing these checks does not replace manual browser tests.

Follow the [acceptance checklist](docs/ACCEPTANCE_CHECKLIST.md) for product workflows, keyboard navigation, responsive layouts, and failure states.

## Team collaboration

The original division of feature areas was:

| Contributor | Primary area |
| --- | --- |
| AM | Homepage, product catalogue, navigation, responsive frontend |
| Isabelle | Product details, favorites, cart and checkout |
| Integration coordinator | API integration, administration, simulated CRUD, integration and testing |

The integrated project contains refactoring across these areas. Confirm specific authorship against commits, pull requests and the team's own review; feature responsibility does not imply sole authorship.

## Documentation

- [Original assignment (Swedish)](docs/ASSIGNMENT.md)
- [Project plan](docs/PROJECT_PLAN.md)
- [API integration notes](docs/API_INTEGRATION.md)
- [Team review tasks](docs/TASKS.md)
- [Manual acceptance checklist](docs/ACCEPTANCE_CHECKLIST.md)

## Limitations

TechNest is a course demonstration, not a production store. Product changes are local to the current browser, checkout is simulated, and admin access is not authenticated. API availability, remote images, browser storage settings and manual accessibility verification are external constraints. No customer addresses or payment data are collected by the demo.

## License

Created for coursework. No separate software license has been specified.
