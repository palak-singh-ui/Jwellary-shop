import { findCatalogProduct } from '../data/catalogData.js';
import {
  findUserById,
  formatCartItem,
  persistUserRecord
} from '../utils/userStoreHelper.js';

export async function getCart(req, res) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ cart: (user.cart || []).map(formatCartItem) });
  } catch {
    return res.status(500).json({ message: 'Unable to load cart.' });
  }
}

export async function addToCart(req, res) {
  try {
    const productId = req.body.productId || req.body.id;
    const quantity = Number(req.body.quantity ?? 1);
    const catalogItem = findCatalogProduct(productId);

    if (!catalogItem || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ message: 'Invalid product or quantity.' });
    }

    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.cart = user.cart || [];
    const existing = user.cart.find((item) => item.productId === catalogItem.id);
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + quantity);
    } else {
      user.cart.push({
        productId: catalogItem.id,
        name: catalogItem.name,
        category: catalogItem.category,
        price: catalogItem.price,
        image: catalogItem.image,
        quantity
      });
    }

    await persistUserRecord(user);
    return res.json({
      message: `${catalogItem.name} added to cart.`,
      cart: user.cart.map(formatCartItem)
    });
  } catch {
    return res.status(500).json({ message: 'Could not add item to cart.' });
  }
}

export async function updateCartItem(req, res) {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 20) {
      return res.status(400).json({ message: 'Quantity must be between 0 and 20.' });
    }

    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.cart = user.cart || [];
    const target = user.cart.find((item) => item.productId === productId);
    if (!target) {
      return res.status(404).json({ message: 'Item not found in cart.' });
    }

    let message;
    if (quantity < 1) {
      user.cart = user.cart.filter((item) => item.productId !== productId);
      message = `${target.name} removed from cart.`;
    } else {
      target.quantity = quantity;
      message = `Updated ${target.name} quantity to ${quantity}.`;
    }

    await persistUserRecord(user);
    return res.json({ message, cart: user.cart.map(formatCartItem) });
  } catch {
    return res.status(500).json({ message: 'Could not update cart.' });
  }
}

export async function removeFromCart(req, res) {
  try {
    const { productId } = req.params;
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const existing = (user.cart || []).find((item) => item.productId === productId);
    user.cart = (user.cart || []).filter((item) => item.productId !== productId);
    await persistUserRecord(user);

    return res.json({
      message: existing ? `${existing.name} removed from cart.` : 'Item removed from cart.',
      cart: user.cart.map(formatCartItem)
    });
  } catch {
    return res.status(500).json({ message: 'Could not remove item from cart.' });
  }
}

export async function clearCart(req, res) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.cart = [];
    await persistUserRecord(user);
    return res.json({ message: 'Cart cleared.', cart: [] });
  } catch {
    return res.status(500).json({ message: 'Could not clear cart.' });
  }
}

export async function syncCart(req, res) {
  try {
    const guestItems = Array.isArray(req.body.items) ? req.body.items : [];
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.cart = user.cart || [];
    for (const guest of guestItems) {
      const product = findCatalogProduct(guest.productId || guest.id);
      const qty = Number(guest.quantity || 1);
      if (!product || !Number.isInteger(qty) || qty < 1) continue;

      const existing = user.cart.find((item) => item.productId === product.id);
      if (existing) {
        existing.quantity = Math.min(20, Math.max(existing.quantity, qty));
      } else {
        user.cart.push({
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          image: product.image,
          quantity: Math.min(20, qty)
        });
      }
    }

    await persistUserRecord(user);
    return res.json({ cart: user.cart.map(formatCartItem) });
  } catch {
    return res.status(500).json({ message: 'Could not sync cart.' });
  }
}
