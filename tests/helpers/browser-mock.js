/** Minimal browser storage and change events for independent Node test files. */
export function installBrowserMocks() {
  const entries = new Map();
  globalThis.localStorage = {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, String(value)),
    removeItem: key => entries.delete(key),
    clear: () => entries.clear(),
  };
  globalThis.window = { addEventListener() {}, dispatchEvent() {} };
  globalThis.Event = class { constructor(type) { this.type = type; } };
  return entries;
}
