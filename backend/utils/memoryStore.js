import crypto from 'crypto';

// Fallback in-memory store used only when MongoDB is unavailable.
export const memoryStore = {
  users: [],
  orders: [],
  contacts: [],
  subscribers: new Set()
};

export const generateId = () => crypto.randomBytes(12).toString('hex');

export const findMemoryUserByEmail = (email) =>
  memoryStore.users.find((u) => u.email === String(email || '').toLowerCase().trim());

export const findMemoryUserById = (id) =>
  memoryStore.users.find((u) => String(u._id) === String(id));
