import test from 'node:test';
import assert from 'node:assert/strict';
const cache = new Map();
globalThis.sessionStorage = {
  getItem: key => cache.get(key) ?? null,
  setItem: (key,value) => cache.set(key,value),
};
import { installBrowserMocks } from "./helpers/browser-mock.js";
installBrowserMocks();
const requests = [];
globalThis.fetch = async (url, options = {}) => {
  requests.push(String(url));
  await Promise.resolve();
  if (String(url).includes('/category/')) {
    const name = String(url).match(/category\/([^?]+)/)[1];
    return {ok: true,json:async()=>({products:[{id:requests.length,title:name,category:name}]})};
  }
  if (String(url).includes('/products/123')) return {ok:true,json:async()=>({id:123,title:'Phone',category:'smartphones'})};
  return {ok:false,status:404,json:async()=>({})};
};
const api = await import('../js/api.js');
test('parallel catalogue callers share four in-flight fetches', async () => {
  const [a,b] = await Promise.all([api.getProducts(),api.getProducts()]);
  assert.equal(a.length,4);
  assert.equal(b.length,4);
  assert.equal(requests.length,4);
  assert.ok(requests.every(url=>url.includes('select=')));
});
test('subsequent catalogue reads reuse cached products', async () => {
  const length = requests.length;
  await api.getProducts();
  assert.equal(requests.length,length);
  assert.ok(cache.has('technest-products-cache-v1'));
});
test('single detail loads one product, not all categories',async()=>{
  const length = requests.length;
  const product = await api.getProduct(123);
  assert.equal(product.title,'Phone');
  assert.equal(requests.length,length+1);
});
test('invalid product IDs do not initiate fetches',async()=>{
  const length = requests.length;
  assert.equal(await api.getProduct('not-a-number'),null);
  assert.equal(requests.length,length);
});
