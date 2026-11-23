
import {
  getCart,
  getFavorites,
  toggleFavorite,
  addToCart,
} from "./storage.js";
export const rootPath = document.body.dataset.root || "./";

export const $ = (selector) => document.querySelector(selector);

export function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value) || 0);
}

export function escapeHTML(value) {
  const characters = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) => characters[character],
  );
}

export function productUrl(id) {
  return (
    `${rootPath}pages/product.html?id=` +
    encodeURIComponent(id)
  );
}

export function imageUrl(product) {
  const value =
    product.thumbnail ||
    product.images?.[0] ||
    "";

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = new URL(value, location.href);

      if (["http:", "https:"].includes(parsed.protocol)) {
        return parsed.href;
      }
    } catch {
      // Invalid image URL: use the fallback below.
    }
  }

  return `${rootPath}assets/images/technest-icon.png`;
}

let toastTimeout;

export function showToast(message) {
  const element = $("#toast");

  if (!element) {
    return;
  }

  element.textContent = message;
  element.classList.add("show");

  // Prevent an earlier timeout from hiding a newer message.
  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    element.classList.remove("show");
  }, 3500);
}

export function showStatus(
  selector,
  message = "",
  type = "",
) {
  const element = $(selector);

  if (!element) {
    return;
  }

  element.textContent = message;

  element.className = type
    ? `status ${type}`
    : "status";

  element.hidden = !message;
}

export function formatCategory(category) {
  return String(category || "Electronics").replaceAll("-", " ");
}

export function updateBadges() {
  const cartQuantity = getCart().reduce(
    (total, entry) => total + entry.quantity,
    0,
  );

  const favoriteQuantity = getFavorites().length;

  document
    .querySelectorAll("[data-cart-count]")
    .forEach((element) => {
      element.textContent = cartQuantity;
      element.closest("a")?.setAttribute("aria-label", `Cart, ${cartQuantity} items`);
    });

  document
    .querySelectorAll("[data-favorite-count]")
    .forEach((element) => {
      element.textContent = favoriteQuantity;
      element.closest("a")?.setAttribute("aria-label", `Favorites, ${favoriteQuantity} saved products`);
    });
}

export function initLayout() {
  const headerContainer = $("#site-header");
  const footerContainer = $("#site-footer");

  const currentPage = document.body.dataset.page;

  const paths = [
    ["Home", "index.html", "home"],
    ["Products", "pages/products.html", "products"],
    ["Favorites", "pages/favorites.html", "favorites"],
    ["Cart", "pages/cart.html", "cart"],
    ["Admin", "pages/admin.html", "admin"],
  ];

  if (headerContainer) {
    const navigationLinks = paths
      .map(([name, path, page]) => {
        const isCurrentPage =
          page === currentPage ||
          (page === "products" && currentPage === "product");

        const currentAttribute = isCurrentPage
          ? 'aria-current="page"'
          : "";

        let counter = "";

        if (page === "favorites") {
          counter = `
            <span
              class="nav-count"
              data-favorite-count
              aria-hidden="true"
            >0</span>
          `;
        }

        if (page === "cart") {
          counter = `
            <span
              class="nav-count"
              data-cart-count
              aria-hidden="true"
            >0</span>
          `;
        }

        return `
          <a href="${rootPath}${path}" ${currentAttribute}>
            ${name}${counter}
          </a>
        `;
      })
      .join("");

    headerContainer.innerHTML = `
      <header class="site-header">
        <div class="site-container header-inner">
          <a
            href="${rootPath}index.html"
            class="brand"
            aria-label="TechNest homepage"
          >
            <img
              src="${rootPath}assets/images/technest-icon.png"
              width="34"
              height="34"
              alt=""
            />

            <span>
              TechNest<span class="brand-dot">.</span>
            </span>
          </a>
          <button
            id="menu-toggle"
            class="menu-toggle"
            type="button"
            aria-expanded="false"
            aria-controls="primary-navigation"
            aria-label="Open navigation menu"
          >
            ☰
          </button>
          <nav
            id="primary-navigation"
            class="primary-nav"
            aria-label="Main navigation"
          >
            ${navigationLinks}
          </nav>

        </div>
      </header>
    `;
  }

  if (footerContainer) {
    footerContainer.innerHTML = `
      <footer class="site-footer">

        <div class="site-container footer-inner">
          <div class="footer-brand-group">
            <a
              href="${rootPath}index.html"
              class="footer-brand"
            >
              TechNest<span>.</span>
            </a>

            <p>
              Thoughtful technology for everyday life.
            </p>
          </div>
          <nav
            class="footer-links"
            aria-label="Footer navigation"
          >
            <a href="${rootPath}pages/products.html">
              Products
            </a>

            <a href="${rootPath}pages/favorites.html">
              Favorites
            </a>

            <a href="${rootPath}pages/admin.html">
              Product management
            </a>

            <a
              href="https://dummyjson.com/docs/products"
              target="_blank"
              rel="noopener noreferrer"
            >
              DummyJSON API ↗
            </a>
          </nav>

        </div>
        <div class="site-container footer-bottom">
          © 2026 TechNest · Student project ·
          Simulated orders only
        </div>

      </footer>
    `;
  }

  const menuToggle = $("#menu-toggle");
  const navigation = $("#primary-navigation");

  if (menuToggle && navigation) {
    function setMenuOpen(open) {
      navigation.classList.toggle("open", open);

      menuToggle.setAttribute(
        "aria-expanded",
        String(open),
      );

      menuToggle.setAttribute(
        "aria-label",
        open
          ? "Close navigation menu"
          : "Open navigation menu",
      );
    }

    // Toggle menu when clicking the mobile menu button.
    menuToggle.addEventListener("click", () => {
      const isOpen = navigation.classList.contains("open");
      setMenuOpen(!isOpen);
    });

    // Close the mobile menu when a navigation link is clicked.
    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        setMenuOpen(false);
      });
    });

    // Allow keyboard users to close the menu with Escape.
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });
  }

  updateBadges();

  // Update counters when storage data changes.
  window.addEventListener(
    "technest:changed",
    updateBadges,
  );

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const favoriteButton = event.target.closest("[data-favorite-id]");
    const cartButton = event.target.closest("[data-add-to-cart]");

    if (favoriteButton) {
      event.preventDefault();

      const productId = favoriteButton.dataset.favoriteId;

      try {
        const active = toggleFavorite(productId);

        // Update all favorite buttons for the same product.
        document
          .querySelectorAll("[data-favorite-id]")
          .forEach((button) => {
            if (button.dataset.favoriteId !== productId) {
              return;
            }

            button.classList.toggle("active", active);

            button.setAttribute(
              "aria-pressed",
              String(active),
            );

            button.textContent = active ? "♥" : "♡";
          });

        showToast(
          active
            ? "Added to favorites"
            : "Removed from favorites",
        );
      } catch (error) {
        showToast(error.message);
      }

      return;
    }

    if (cartButton) {
      event.preventDefault();

      if (cartButton.disabled) {
        return;
      }

      try {
        const productId = cartButton.dataset.addToCart;

        addToCart(productId);

        showToast("Added to cart");
      } catch (error) {
        showToast(error.message);
      }
    }
  });
}

export function productCard(product, favoriteIds = null) {
  const productId = product.id;

  const favoriteSelected = (favoriteIds || new Set(getFavorites())).has(Number(productId));

  const soldOut = Number(product.stock) === 0;

  const categoryName = formatCategory(product.category);

  const brandName = product.brand || categoryName;

  const favoriteSymbol = favoriteSelected ? "♥" : "♡";

  const favoriteLabel = "Toggle favorite";

  const buttonLabel = soldOut ? "Sold out" : "+ Add";

  return `
    <article class="product-card">
      <div class="product-photo">
        <img
          loading="lazy"
          src="${escapeHTML(imageUrl(product))}"
          alt="${escapeHTML(product.title)}"
        />
      </div>
      <button
        class="favorite-button ${favoriteSelected ? "active" : ""}"
        type="button"
        data-favorite-id="${escapeHTML(productId)}"
        aria-label="${favoriteLabel}: ${escapeHTML(product.title)}"
        aria-pressed="${favoriteSelected}"
      >
        ${favoriteSymbol}
      </button>
      <div class="product-meta">

        <span class="eyebrow">
          ${escapeHTML(brandName)}
        </span>

        <a href="${productUrl(productId)}">
          <h3>${escapeHTML(product.title)}</h3>
        </a>
        <div class="product-bottom">

          <strong>
            ${formatPrice(product.price)}
          </strong>

          <button
            class="add-button"
            type="button"
            data-add-to-cart="${escapeHTML(productId)}"
            aria-label="Add ${escapeHTML(product.title)} to cart"
            ${soldOut ? "disabled" : ""}
          >
            ${buttonLabel}
          </button>

        </div>
      </div>

    </article>
  `;
}
