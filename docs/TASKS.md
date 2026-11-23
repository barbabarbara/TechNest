# TechNest — Group Review and Delivery Tasks

This checklist distinguishes **features implemented in code** from **checks the group still needs to perform**. A checked implementation item does not by itself prove accessibility or browser acceptance.

## Implemented features

- [x] Six HTML pages with shared navigation and footer.
- [x] DummyJSON electronics catalogue, individual product details and product cards.
- [x] Combined search, category filtering and price/name sorting.
- [x] Favorites with LocalStorage persistence.
- [x] Cart quantities, order-preserving quantity updates, totals and simulated checkout.
- [x] Admin create, update, delete and reset using simulated DummyJSON API and local overlays.
- [x] Loading feedback, retry/error controls and API timeout.
- [x] Catalogue request sharing, short-lived caching and debounced search.
- [x] Automated tests for API, storage, catalogue logic, HTML/UI contracts and regressions.

## Testing required before submission

- [ ] On the final branch, run `npm run check` and save the results.
- [ ] Open all six pages through navigation, including a small-screen menu.
- [ ] Test mobile (375–390 px), tablet (768 px) and desktop (1440 px) layouts.
- [ ] Test keyboard-only navigation, focus visibility and focus after cart quantity changes.
- [ ] Test screen-reader announcements and contrast as far as available.
- [ ] Search, filter and sort together; verify empty results and reset controls.
- [ ] Verify favorite/cart persistence after refresh and in a second tab.
- [ ] Create, edit, delete and reset products; check expected network calls and browser storage.
- [ ] Simulate an API failure and verify readable error/retry behavior.
- [ ] Verify simulated checkout confirmation and empty cart.
- [ ] Check Console for uncaught errors and Network for failed requests.
- [ ] Review the final commit and pull-request diff with all teammates.
- [ ] Verify submission requirements against [ASSIGNMENT.md](ASSIGNMENT.md).
- [ ] Rehearse each person's contribution and the oral presentation.

## Submission information

- **Repository:** https://github.com/barbabarbara/TechNest


For step-by-step browser checks, use [ACCEPTANCE_CHECKLIST.md](ACCEPTANCE_CHECKLIST.md).
