/** Calculation helpers independent of DOM and browser storage. */
export function calculateCart(rows) {
  return rows.reduce((summary, { item, product }) => ({
    count: summary.count + item.quantity,
    total: summary.total + Number(product.price || 0) * item.quantity,
  }), { count: 0, total: 0 });
}
