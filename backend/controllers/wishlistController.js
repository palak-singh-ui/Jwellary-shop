import { findCatalogProduct } from '../data/catalogData.js';
import {
  findUserById,
  formatWishlistItem,
  persistUserRecord
} from '../utils/userStoreHelper.js';

export async function getWishlist(req, res) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ wishlist: (user.wishlist || []).map(formatWishlistItem) });
  } catch {
    return res.status(500).json({ message: 'Unable to load wishlist.' });
  }
}

export async function toggleWishlist(req, res) {
  try {
    const productId = req.body.productId || req.body.id;
    const catalogItem = findCatalogProduct(productId);
    if (!catalogItem) {
      return res.status(400).json({ message: 'Invalid product.' });
    }

    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.wishlist = user.wishlist || [];
    const exists = user.wishlist.some((item) => item.productId === catalogItem.id);
    let added = false;

    if (exists) {
      user.wishlist = user.wishlist.filter((item) => item.productId !== catalogItem.id);
    } else {
      user.wishlist.push({
        productId: catalogItem.id,
        name: catalogItem.name,
        category: catalogItem.category,
        price: catalogItem.price,
        image: catalogItem.image,
        description: catalogItem.description
      });
      added = true;
    }

    await persistUserRecord(user);
    return res.json({
      added,
      message: added
        ? `${catalogItem.name} saved to your wishlist.`
        : `${catalogItem.name} removed from your wishlist.`,
      wishlist: user.wishlist.map(formatWishlistItem)
    });
  } catch {
    return res.status(500).json({ message: 'Could not update wishlist.' });
  }
}

export async function removeFromWishlist(req, res) {
  try {
    const { productId } = req.params;
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const existing = (user.wishlist || []).find((item) => item.productId === productId);
    user.wishlist = (user.wishlist || []).filter((item) => item.productId !== productId);
    await persistUserRecord(user);

    return res.json({
      message: existing
        ? `${existing.name} removed from your wishlist.`
        : 'Item removed from your wishlist.',
      wishlist: user.wishlist.map(formatWishlistItem)
    });
  } catch {
    return res.status(500).json({ message: 'Could not remove item from wishlist.' });
  }
}

export async function syncWishlist(req, res) {
  try {
    const guestItems = Array.isArray(req.body.items) ? req.body.items : [];
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.wishlist = user.wishlist || [];
    for (const guest of guestItems) {
      const product = findCatalogProduct(guest.productId || guest.id);
      if (!product) continue;
      if (!user.wishlist.some((item) => item.productId === product.id)) {
        user.wishlist.push({
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          image: product.image,
          description: product.description
        });
      }
    }

    await persistUserRecord(user);
    return res.json({ wishlist: user.wishlist.map(formatWishlistItem) });
  } catch {
    return res.status(500).json({ message: 'Could not sync wishlist.' });
  }
}
