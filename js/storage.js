/** Browser persistence for TechNest. No personal or payment details are stored. */
const KEY = "technest-store-v2";
export const MAX_CART_QUANTITY = 99;
export const LOCAL_PRODUCT_ID_START = 1000000;
const NEXT_ID_KEY = "technest-next-local-id-v1";
let lastRaw;
let lastParsed;
const EMPTY = { favorites: [], cart: [], overrides: { created: [], updated: {}, deleted: [] } };

function readStore() {
  try {
    const raw = localStorage.getItem(KEY) || "null";
    if (raw === lastRaw && lastParsed) return structuredClone(lastParsed);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return structuredClone(EMPTY);
    const normalized = {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      overrides: {
        created: Array.isArray(parsed.overrides?.created) ? parsed.overrides.created : [],
        updated: parsed.overrides?.updated && typeof parsed.overrides.updated === "object" ? parsed.overrides.updated : {},
        deleted: Array.isArray(parsed.overrides?.deleted) ? parsed.overrides.deleted : [],
      },
    };
    lastRaw = raw;
    lastParsed = normalized;
    return structuredClone(normalized);
  } catch {
    return structuredClone(EMPTY);
  }
}

function writeStore(data) {
  try {
    const raw = JSON.stringify(data);
    localStorage.setItem(KEY, raw);
    lastRaw = raw;
    lastParsed = structuredClone(data);
  } catch (error) {
    throw new Error("Unable to save in this browser. Check your storage settings.", { cause: error });
  }
  window.dispatchEvent(new Event("technest:changed"));
}

export function getFavorites() { return readStore().favorites; }
export function isFavorite(id) { return getFavorites().includes(Number(id)); }
export function toggleFavorite(id) {
  const numericId = Number(id);
  const data = readStore();
  data.favorites = data.favorites.includes(numericId)
    ? data.favorites.filter(value => value !== numericId)
    : [...data.favorites, numericId];
  writeStore(data);
  return data.favorites.includes(numericId);
}

export function getCart() {
  const data = readStore();
  const deleted = new Set(data.overrides.deleted.map(Number));
  const created = new Set(data.overrides.created.map(product => Number(product.id)));
  return data.cart.filter(item => !deleted.has(Number(item.id)) &&
    (Number(item.id) < LOCAL_PRODUCT_ID_START || created.has(Number(item.id))));
}
export function addToCart(id, count = 1) {
  const numericId = Number(id);
  if (!Number.isFinite(numericId) || !Number.isInteger(count) || count < 1) return;
  const data = readStore();
  const item = data.cart.find(entry => entry.id === numericId);
  if (item) item.quantity = Math.min(MAX_CART_QUANTITY, item.quantity + count);
  else data.cart.push({ id: numericId, quantity: Math.min(MAX_CART_QUANTITY, count) });
  writeStore(data);
}
export function setQuantity(id, quantity) {
  const numericId = Number(id);
  const numericQuantity = Number(quantity);
  if (!Number.isInteger(numericQuantity)) return;
  const data = readStore();
  const item = data.cart.find(entry => entry.id === numericId);
  if (numericQuantity <= 0) data.cart = data.cart.filter(entry => entry.id !== numericId);
  else if (item) item.quantity = Math.min(MAX_CART_QUANTITY, numericQuantity);
  else data.cart.push({ id: numericId, quantity: Math.min(MAX_CART_QUANTITY, numericQuantity) });
  writeStore(data);
}
export function clearCart() {
  const data = readStore();
  data.cart = [];
  writeStore(data);
}

export function getOverrides() { return readStore().overrides; }
export function saveOverrides(overrides) {
  const data = readStore();
  data.overrides = overrides;
  writeStore(data);
}
export function resetOverrides() {
  const data = readStore();
  const removedIds = new Set(data.overrides.created.map(product => Number(product.id)));
  data.favorites = data.favorites.filter(id => !removedIds.has(Number(id)));
  data.cart = data.cart.filter(item => !removedIds.has(Number(item.id)));
  data.overrides = structuredClone(EMPTY.overrides);
  writeStore(data);
}
export function removeDeletedProductReferences(ids) {
  const data = readStore();
  const blocked = new Set(ids.map(Number));
  data.favorites = data.favorites.filter(id => !blocked.has(Number(id)));
  data.cart = data.cart.filter(item => !blocked.has(Number(item.id)));
  writeStore(data);
}

/** IDs are monotonic across resets, and never collide with old browser references. */
export function nextLocalProductId() {
  const data = readStore();
  const used = data.overrides.created.map(product => Number(product.id));
  const previous = Number(localStorage.getItem(NEXT_ID_KEY)) || LOCAL_PRODUCT_ID_START;
  const next = Math.max(LOCAL_PRODUCT_ID_START, previous, ...used) + 1;
  localStorage.setItem(NEXT_ID_KEY, String(next));
  return next;
}

/** Other tabs receive the same storage updates without writing them back. */
if (typeof window !== "undefined") {
  window.addEventListener?.("storage", event => {
    if (event.key === KEY) {
      lastRaw = undefined;
      lastParsed = undefined;
      window.dispatchEvent(new Event("technest:changed"));
    }
  });
}

/** Prune stale IDs after product data has been retrieved successfully. */
export function pruneMissingCartProducts(validIds) {
  const valid = new Set(validIds.map(Number));
  const data = readStore();
  const cart = data.cart.filter(item => valid.has(Number(item.id)));
  if (cart.length !== data.cart.length) {
    data.cart = cart;
    writeStore(data);
  }
}
