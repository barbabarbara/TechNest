/** DummyJSON requests and browser-local simulated CRUD overlay. */
import { getOverrides, LOCAL_PRODUCT_ID_START } from "./storage.js";

export const CATEGORIES = Object.freeze(["smartphones", "laptops", "tablets", "mobile-accessories"]);
const BASE = "https://dummyjson.com/products";
const FIELDS = "id,title,description,category,price,stock,brand,rating,thumbnail,images";
const CACHE_KEY = "technest-products-cache-v1";
const CACHE_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 10000;
let baseProducts = null;
let inFlight = null;
let detailRequests = new Map();

function cacheRead() {
  try {
    const cachedEntry = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    return cachedEntry && Date.now() - cachedEntry.at < CACHE_MS && Array.isArray(cachedEntry.products)
      ? cachedEntry.products : null;
  } catch { return null; }
}
function cacheWrite(products) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), products })); }
  catch { /* Storage can be disabled; requests still work. */ }
}
async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${BASE}${path}`, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error(`The product service returned HTTP ${response.status}.`);
    const result = await response.json();
    if (!result || typeof result !== "object") throw new Error("Unexpected product data.");
    return result;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("The product service took too long. Please try again.");
    if (/HTTP |Unexpected product data/.test(error.message)) throw error;
    throw new Error("Could not connect to the product service. Please try again.", { cause: error });
  } finally { clearTimeout(timeout); }
}

function overlay(products) {
  const { created, updated, deleted } = getOverrides();
  const removed = new Set(deleted.map(Number));

  return [
    // Show newly created products first (newest first).
    ...created
      .filter(product => !removed.has(Number(product.id)))
      .reverse(),

    // Show existing products from DummyJSON afterwards.
    ...products
      .filter(product => !removed.has(Number(product.id)))
      .map(product => ({
        ...product,
        ...(updated[product.id] || {}),
      })),
  ];
}

async function fetchBaseProducts() {
  const results = await Promise.all(CATEGORIES.map(async category => {
    const result = await request(`/category/${category}?limit=0&select=${FIELDS}`);
    if (!Array.isArray(result.products)) throw new Error("Unexpected product data.");
    return result.products;
  }));
  return results.flat();
}
export async function getProducts({ fresh = false } = {}) {
  if (!fresh && !baseProducts) baseProducts = cacheRead();
  if (!fresh && baseProducts) return overlay(baseProducts);
  if (!inFlight) {
    inFlight = fetchBaseProducts().then(products => {
      baseProducts = products;
      cacheWrite(products);
      return products;
    }).finally(() => { inFlight = null; });
  }
  return overlay(await inFlight);
}
export async function getProduct(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) return null;
  const overrides = getOverrides();
  if (overrides.deleted.includes(numericId)) return null;
  if (numericId >= LOCAL_PRODUCT_ID_START) {
    return overrides.created.find(product => product.id === numericId) || null;
  }
  const cached = (baseProducts || cacheRead())?.find(product => product.id === numericId);
  if (cached) return { ...cached, ...(overrides.updated[numericId] || {}) };
  if (!detailRequests.has(numericId)) {
    const task = request(`/${numericId}?select=${FIELDS}`)
      .finally(() => detailRequests.delete(numericId));
    detailRequests.set(numericId, task);
  }
  try { return { ...(await detailRequests.get(numericId)), ...(overrides.updated[numericId] || {}) }; }
  catch (error) {
    if (/HTTP 404/.test(error.message)) return null;
    throw error;
  }
}
export async function getProductsByIds(ids) {
  const uniqueIds = [...new Set(ids.map(Number).filter(Number.isInteger))];
  const products = await Promise.all(uniqueIds.map(getProduct));
  return products.filter(Boolean);
}
const jsonOptions = (method, data) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
export const createProduct = data => request("/add", jsonOptions("POST", data));
export const updateProduct = (id, data) => request(`/${encodeURIComponent(id)}`, jsonOptions("PUT", data));
export const deleteProduct = id => request(`/${encodeURIComponent(id)}`, { method: "DELETE" });
