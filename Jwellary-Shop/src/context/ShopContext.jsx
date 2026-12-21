import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { authApi, cartApi, orderApi, wishlistApi } from '../api';
import ToastContainer from '../Components/ToastContainer';

const ShopContext = createContext(null);

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => read('jz_cart', []));
  const [wishlist, setWishlist] = useState(() => read('jz_wishlist', []));
  const [user, setUser] = useState(() => read('jz_user', null));
  const [orders, setOrders] = useState(() => read('jz_orders', []));
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const dismissToast = useCallback((id) => {
    clearTimeout(timersRef.current[id]);
    delete timersRef.current[id];
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', action = null) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type, action }]);
      timersRef.current[id] = setTimeout(() => dismissToast(id), 3200);
    },
    [dismissToast]
  );

  useEffect(() => {
    localStorage.setItem('jz_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('jz_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('jz_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('jz_orders', JSON.stringify(orders));
  }, [orders]);

  const refreshOrders = useCallback(async () => {
    if (!localStorage.getItem('jz_token')) return;
    try {
      const data = await orderApi.getOrders();
      if (Array.isArray(data.orders)) setOrders(data.orders);
    } catch {
      // Keep local orders cache if backend is temporarily unreachable.
    }
  }, []);

  // Hydrate authenticated user's profile, cart, wishlist, and orders from backend on load
  useEffect(() => {
    const token = localStorage.getItem('jz_token');
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const [meData, ordersData] = await Promise.all([
          authApi.getMe(),
          orderApi.getOrders().catch(() => ({ orders: null }))
        ]);
        if (cancelled) return;
        if (meData?.user) setUser(meData.user);
        if (Array.isArray(meData?.cart)) setCart(meData.cart);
        if (Array.isArray(meData?.wishlist)) setWishlist(meData.wishlist);
        if (Array.isArray(ordersData?.orders)) setOrders(ordersData.orders);
      } catch (err) {
        if (err.status === 401) {
          localStorage.removeItem('jz_token');
          setUser(null);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const completeAuth = useCallback(
    async (authPayload) => {
      localStorage.setItem('jz_token', authPayload.token);
      setUser(authPayload.user);

      try {
        const guestCart = read('jz_cart', []);
        const guestWishlist = read('jz_wishlist', []);

        const [cartRes, wishRes, ordersRes] = await Promise.all([
          guestCart.length ? cartApi.syncCart(guestCart) : cartApi.getCart(),
          guestWishlist.length ? wishlistApi.syncWishlist(guestWishlist) : wishlistApi.getWishlist(),
          orderApi.getOrders().catch(() => ({ orders: [] }))
        ]);

        if (Array.isArray(cartRes?.cart)) setCart(cartRes.cart);
        if (Array.isArray(wishRes?.wishlist)) setWishlist(wishRes.wishlist);
        if (Array.isArray(ordersRes?.orders)) setOrders(ordersRes.orders);
      } catch {
        // Fallback silently if sync fails
      }

      showToast(authPayload.message || `Welcome, ${authPayload.user.name}!`, 'success');
    },
    [showToast]
  );

  const addToCart = useCallback(
    async (product) => {
      const token = localStorage.getItem('jz_token');
      if (token) {
        try {
          const data = await cartApi.addToCart(product.id, 1);
          setCart(data.cart);
          showToast(data.message || `${product.name} added to your cart.`, 'cart', {
            label: 'View Cart',
            to: '/cart'
          });
          return;
        } catch (err) {
          if (err.status === 400 || err.status === 401) {
            showToast(err.message, 'error');
            return;
          }
        }
      }

      setCart((old) =>
        old.some((x) => x.id === product.id)
          ? old.map((x) => (x.id === product.id ? { ...x, quantity: x.quantity + 1 } : x))
          : [...old, { ...product, quantity: 1 }]
      );
      showToast(`${product.name} added to your cart.`, 'cart', {
        label: 'View Cart',
        to: '/cart'
      });
    },
    [showToast]
  );

  const updateQty = useCallback(
    async (id, quantity) => {
      const target = cart.find((x) => x.id === id);
      const token = localStorage.getItem('jz_token');

      if (token) {
        try {
          const data =
            quantity < 1
              ? await cartApi.removeFromCart(id)
              : await cartApi.updateCartItem(id, quantity);
          setCart(data.cart);
          if (quantity < 1) {
            showToast(data.message || 'Item removed from cart.', 'info');
          }
          return;
        } catch (err) {
          if (err.status === 400) {
            showToast(err.message, 'error');
            return;
          }
        }
      }

      setCart((old) =>
        quantity < 1 ? old.filter((x) => x.id !== id) : old.map((x) => (x.id === id ? { ...x, quantity } : x))
      );
      if (quantity < 1 && target) {
        showToast(`${target.name} removed from cart.`, 'info');
      }
    },
    [cart, showToast]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      const token = localStorage.getItem('jz_token');
      if (token) {
        try {
          const data = await wishlistApi.toggleWishlist(product.id);
          setWishlist(data.wishlist);
          showToast(
            data.message,
            'wishlist',
            data.added ? { label: 'View Wishlist', to: '/wishlist' } : null
          );
          return;
        } catch (err) {
          if (err.status === 400 || err.status === 401) {
            showToast(err.message, 'error');
            return;
          }
        }
      }

      const exists = wishlist.some((x) => x.id === product.id);
      setWishlist((old) =>
        exists ? old.filter((x) => x.id !== product.id) : [...old, product]
      );
      showToast(
        exists
          ? `${product.name} removed from your wishlist.`
          : `${product.name} saved to your wishlist.`,
        'wishlist',
        !exists ? { label: 'View Wishlist', to: '/wishlist' } : null
      );
    },
    [wishlist, showToast]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('jz_token');
    localStorage.removeItem('jz_user');
    setUser(null);
    setOrders([]);
    showToast('You have been logged out.', 'info');
  }, [showToast]);

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      user,
      orders,
      setUser,
      setOrders,
      setCart,
      completeAuth,
      refreshOrders,
      addToCart,
      updateQty,
      toggleWishlist,
      logout,
      showToast,
      cartCount: cart.reduce((n, x) => n + x.quantity, 0),
      total: cart.reduce((n, x) => n + x.price * x.quantity, 0)
    }),
    [
      cart,
      wishlist,
      user,
      orders,
      completeAuth,
      refreshOrders,
      addToCart,
      updateQty,
      toggleWishlist,
      logout,
      showToast
    ]
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ShopContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useShop = () => useContext(ShopContext);
