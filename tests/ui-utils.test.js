import test from 'node:test';
import assert from 'node:assert/strict';
import { installBrowserMocks } from "./helpers/browser-mock.js";
installBrowserMocks();
globalThis.document = { body: { dataset: { root: './' } } };
globalThis.location = { href: 'https://example.org/shop/index.html' };
const ui = await import('../js/ui.js');

test('escapeHTML escapes potentially dangerous content', () => {
  assert.equal(ui.escapeHTML('<script>"&\'</script>'), '&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;');
});
test('imageUrl blocks unsafe protocols and provides safe fallback', () => {
  assert.equal(ui.imageUrl({thumbnail:'javascript:alert(1)'}), './assets/images/technest-icon.png');
  assert.equal(ui.imageUrl({thumbnail:'https://example.org/pic.png'}),'https://example.org/pic.png');
});
test('productCard renders one product link and a stable favorite label', () => {
  const html = ui.productCard({id:3, title:'Example', category:'laptops', price:20,stock:4}, new Set());
  assert.equal((html.match(/href=/g)||[]).length, 1);
  assert.match(html, /aria-label="Toggle favorite: Example"/);
});
