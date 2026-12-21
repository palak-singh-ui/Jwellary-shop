import apiClient from './client';

export const authApi = {
  signup: (payload) => apiClient.post('/auth/signup', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  googleLogin: (credential) => apiClient.post('/auth/google', { credential }).then((r) => r.data),
  getMe: () => apiClient.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => apiClient.put('/auth/profile', payload).then((r) => r.data)
};

export const productApi = {
  getCategories: () => apiClient.get('/products/categories').then((r) => r.data),
  getProducts: (params = {}) => apiClient.get('/products', { params }).then((r) => r.data),
  getProductById: (id) => apiClient.get(`/products/${encodeURIComponent(id)}`).then((r) => r.data)
};

export const cartApi = {
  getCart: () => apiClient.get('/cart').then((r) => r.data),
  addToCart: (productId, quantity = 1) =>
    apiClient.post('/cart', { productId, quantity }).then((r) => r.data),
  updateCartItem: (productId, quantity) =>
    apiClient.put(`/cart/${encodeURIComponent(productId)}`, { quantity }).then((r) => r.data),
  removeFromCart: (productId) =>
    apiClient.delete(`/cart/${encodeURIComponent(productId)}`).then((r) => r.data),
  clearCart: () => apiClient.delete('/cart').then((r) => r.data),
  syncCart: (items) => apiClient.post('/cart/sync', { items }).then((r) => r.data)
};

export const wishlistApi = {
  getWishlist: () => apiClient.get('/wishlist').then((r) => r.data),
  toggleWishlist: (productId) =>
    apiClient.post('/wishlist/toggle', { productId }).then((r) => r.data),
  removeFromWishlist: (productId) =>
    apiClient.delete(`/wishlist/${encodeURIComponent(productId)}`).then((r) => r.data),
  syncWishlist: (items) => apiClient.post('/wishlist/sync', { items }).then((r) => r.data)
};

export const orderApi = {
  getOrders: () => apiClient.get('/orders').then((r) => r.data),
  getOrderById: (id) => apiClient.get(`/orders/${encodeURIComponent(id)}`).then((r) => r.data),
  createCodOrder: (payload) => apiClient.post('/orders', payload).then((r) => r.data),
  createPaymentOrder: (payload) =>
    apiClient.post('/payment/create-order', payload).then((r) => r.data),
  verifyPayment: (payload) => apiClient.post('/payment/verify', payload).then((r) => r.data)
};

export const contactApi = {
  submitMessage: (payload) => apiClient.post('/contact', payload).then((r) => r.data)
};

export const newsletterApi = {
  subscribe: (email) => apiClient.post('/newsletter/subscribe', { email }).then((r) => r.data)
};
