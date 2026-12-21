import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { findMemoryUserByEmail, findMemoryUserById, generateId, memoryStore } from './memoryStore.js';

export const safeUser = (user) => ({
  id: String(user._id || user.id),
  name: user.name,
  email: user.email
});

export const formatCartItem = (item) => ({
  id: item.productId || item.id,
  productId: item.productId || item.id,
  name: item.name,
  category: item.category,
  price: item.price,
  image: item.image,
  quantity: item.quantity
});

export const formatWishlistItem = (item) => ({
  id: item.productId || item.id,
  productId: item.productId || item.id,
  name: item.name,
  category: item.category,
  price: item.price,
  image: item.image,
  description: item.description || ''
});

export async function findUserByEmail(email) {
  const normalized = String(email || '').toLowerCase().trim();
  if (isDbConnected()) return User.findOne({ email: normalized });
  return findMemoryUserByEmail(normalized);
}

export async function findUserById(id) {
  if (isDbConnected()) return User.findById(id);
  return findMemoryUserById(id);
}

export async function createUserRecord(data) {
  const normalizedEmail = String(data.email || '').toLowerCase().trim();
  if (isDbConnected()) {
    return User.create({ ...data, email: normalizedEmail });
  }
  const user = {
    _id: generateId(),
    name: data.name,
    email: normalizedEmail,
    password: data.password || null,
    googleId: data.googleId || null,
    cart: [],
    wishlist: [],
    createdAt: new Date()
  };
  memoryStore.users.push(user);
  return user;
}

export async function persistUserRecord(user) {
  if (isDbConnected() && typeof user.save === 'function') {
    await user.save();
  }
  return user;
}
