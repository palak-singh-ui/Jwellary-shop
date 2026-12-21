import { findCatalogProduct } from '../data/catalogData.js';

export function calculateOrderTotals(items) {
  if (!Array.isArray(items) || !items.length) {
    throw new Error('Your cart is empty.');
  }

  let subtotal = 0;
  const normalizedItems = [];

  for (const item of items) {
    const productId = item.productId || item.id;
    const product = findCatalogProduct(productId);
    const qty = Number(item.quantity);

    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      throw new Error('Invalid cart item.');
    }

    subtotal += product.price * qty;
    normalizedItems.push({
      id: product.id,
      productId: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      quantity: qty
    });
  }

  const shipping = subtotal >= 999 ? 0 : 99;
  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    items: normalizedItems
  };
}
