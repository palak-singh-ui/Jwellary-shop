import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  FaCheck,
  FaHeart,
  FaLock,
  FaMinus,
  FaMoneyBillWave,
  FaPlus,
  FaTrash
} from 'react-icons/fa';
import Header from '../Components/Header';
import Footer from '../Components/Footer';
import { authApi, orderApi, productApi } from '../api';
import { categories as fallbackCategories, products as fallbackProducts } from '../data';
import { useShop } from '../context/ShopContext';
import '../Pages/CSS/Shop.css';

const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function Shell({ children }) {
  return (
    <>
      <Header />
      <main className="shop-page">{children}</main>
      <Footer />
    </>
  );
}

function ProductCard({ p }) {
  const { addToCart, wishlist, toggleWishlist } = useShop();
  const [addedFeedback, setAddedFeedback] = useState(false);
  const saved = wishlist.some((x) => x.id === p.id);

  const handleAdd = async () => {
    await addToCart(p);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <article className="shop-product">
      <div className="shop-product-image">
        <Link to={`/product/${p.id}`}>
          <img src={p.image} alt={p.name} />
        </Link>
        <button
          type="button"
          className={`wish-btn ${saved ? 'saved' : ''}`}
          onClick={() => toggleWishlist(p)}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <FaHeart />
        </button>
      </div>
      <div className="shop-product-info">
        <small>{p.category}</small>
        <Link to={`/product/${p.id}`} className="product-name">
          {p.name}
        </Link>
        <strong>{money(p.price)}</strong>
        <button type="button" className="jz-primary-btn" onClick={handleAdd}>
          {addedFeedback ? (
            <>
              <FaCheck style={{ marginRight: 6 }} /> Added!
            </>
          ) : (
            'Add to Cart'
          )}
        </button>
      </div>
    </article>
  );
}

export function Collections() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'All';
  const search = params.get('search') || '';

  const [sort, setSort] = useState('featured');
  const [categories, setCategories] = useState(fallbackCategories);
  const [items, setItems] = useState(fallbackProducts);
  const requestKey = `${category}|${search}|${sort}`;
  const [loadedKey, setLoadedKey] = useState('');
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await productApi.getCategories();
        if (active && Array.isArray(res.categories)) {
          setCategories(res.categories);
        }
      } catch {
        // Keep fallback categories
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await productApi.getProducts({ category, search, sort });
        if (active && Array.isArray(res.products)) {
          setItems(res.products);
          setLoadedKey(requestKey);
          return;
        }
      } catch {
        // Fallback to local filter when backend is unreachable
      }

      if (!active) return;
      const filtered = fallbackProducts.filter(
        (p) =>
          (category === 'All' || p.category === category) &&
          `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase())
      );
      if (sort === 'low') filtered.sort((x, y) => x.price - y.price);
      if (sort === 'high') filtered.sort((x, y) => y.price - x.price);
      setItems(filtered);
      setLoadedKey(requestKey);
    })();

    return () => {
      active = false;
    };
  }, [category, sort, search, requestKey]);

  const selectCategory = (nextCat) => {
    const next = new URLSearchParams(params);
    if (nextCat === 'All') next.delete('category');
    else next.set('category', nextCat);
    setParams(next);
  };

  return (
    <Shell>
      <div className="shop-banner">
        <p>EXPLORE OUR WORLD</p>
        <h1>Our Collections</h1>
        <span>Find the perfect piece for every moment.</span>
      </div>

      <div className="shop-content">
        <div className="collection-chips">
          <button
            type="button"
            className={category === 'All' ? 'active' : ''}
            onClick={() => selectCategory('All')}
          >
            All Jewellery
          </button>
          {categories.map((c) => (
            <button
              type="button"
              key={c.name}
              className={category === c.name ? 'active' : ''}
              onClick={() => selectCategory(c.name)}
            >
              {c.title}
            </button>
          ))}
        </div>

        <div className="shop-toolbar">
          <span>
            {loading ? 'Loading designs...' : `${items.length} beautiful designs`}
            {search ? ` for "${search}"` : ''}
          </span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        <div className="shop-grid">
          {items.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>

        {!loading && !items.length && (
          <p className="empty-state">No jewellery found. Try another search or category.</p>
        )}
      </div>
    </Shell>
  );
}

export function ProductDetails() {
  const { id } = useParams();
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const [product, setProduct] = useState(() => fallbackProducts.find((x) => x.id === id) || null);
  const [loading, setLoading] = useState(!product);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await productApi.getProductById(id);
        if (active && res.product) {
          setProduct(res.product);
        }
      } catch {
        if (active) {
          setProduct(fallbackProducts.find((x) => x.id === id) || null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <Shell>
        <p className="empty-state">Loading product details...</p>
      </Shell>
    );
  }

  if (!product) {
    return (
      <Shell>
        <p className="empty-state">
          Product not found. <Link to="/collections">Browse collections</Link>
        </p>
      </Shell>
    );
  }

  const saved = wishlist.some((x) => x.id === product.id);

  return (
    <Shell>
      <div className="detail-layout">
        <img src={product.image} alt={product.name} />
        <div>
          <small>{product.category}</small>
          <h1>{product.name}</h1>
          <h2>{money(product.price)}</h2>
          <p>{product.description}</p>
          <p>
            ✓ Quality checked jewellery
            <br />✓ Secure checkout
            <br />✓ Easy customer support
          </p>
          <div className="detail-actions">
            <button type="button" className="jz-primary-btn" onClick={() => addToCart(product)}>
              Add to Cart
            </button>
            <button
              type="button"
              className={`jz-outline-btn ${saved ? 'saved' : ''}`}
              onClick={() => toggleWishlist(product)}
            >
              <FaHeart style={{ marginRight: 6 }} />
              {saved ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
          </div>
        </div>
      </div>
    </Shell>
  );
}

export function Wishlist() {
  const { wishlist, toggleWishlist, addToCart } = useShop();

  return (
    <Shell>
      <div className="shop-content">
        <h1 className="page-title">My Wishlist</h1>
        {wishlist.length ? (
          <div className="shop-grid">
            {wishlist.map((p) => (
              <article className="shop-product" key={p.id}>
                <div className="shop-product-image">
                  <Link to={`/product/${p.id}`}>
                    <img src={p.image} alt={p.name} />
                  </Link>
                </div>
                <div className="shop-product-info">
                  <b>{p.name}</b>
                  <strong>{money(p.price)}</strong>
                  <button type="button" className="jz-primary-btn" onClick={() => addToCart(p)}>
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    className="jz-text-btn"
                    onClick={() => toggleWishlist(p)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            Your wishlist is waiting for something beautiful.{' '}
            <Link to="/collections">Explore collections</Link>
          </div>
        )}
      </div>
    </Shell>
  );
}

export function Cart() {
  const { cart, updateQty, total } = useShop();

  return (
    <Shell>
      <div className="shop-content">
        <h1 className="page-title">Shopping Cart</h1>
        {!cart.length ? (
          <div className="empty-state">
            Your cart is empty. <Link to="/collections">Continue shopping</Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cart.map((p) => (
                <div className="cart-row" key={p.id}>
                  <img src={p.image} alt={p.name} />
                  <div className="cart-item-info">
                    <b>{p.name}</b>
                    <span>{money(p.price)}</span>
                    <div className="qty-control">
                      <button
                        type="button"
                        onClick={() => updateQty(p.id, p.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <FaMinus />
                      </button>
                      <span>{p.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(p.id, p.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <FaPlus />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => updateQty(p.id, 0)}
                    aria-label="Remove item"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>

            <aside className="summary-card">
              <h3>Order Summary</h3>
              <p>
                Subtotal <b>{money(total)}</b>
              </p>
              <p>
                Shipping <b>{total >= 999 ? 'FREE' : '₹99'}</b>
              </p>
              <hr />
              <h3>
                Total <b>{money(total + (total >= 999 ? 0 : 99))}</b>
              </h3>
              <Link className="jz-primary-btn full-btn" to="/checkout">
                Proceed to Checkout
              </Link>
              <Link className="continue-link" to="/collections">
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </Shell>
  );
}

export function Checkout() {
  const { cart, total, user, setOrders, setCart, showToast } = useShop();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [address, setAddress] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    line: '',
    city: '',
    state: '',
    pincode: ''
  });
  const [busy, setBusy] = useState(false);

  const shipping = total >= 999 ? 0 : 99;
  const amount = total + shipping;

  const change = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!cart.length) return;
    if (!user) {
      showToast('Please sign in to place your order.', 'info');
      navigate('/');
      return;
    }

    setBusy(true);
    try {
      if (paymentMethod === 'cod') {
        const res = await orderApi.createCodOrder({ items: cart, address });
        setOrders((old) => [res.order, ...old]);
        setCart([]);
        showToast(res.message || 'Order placed successfully!', 'success');
        navigate('/orders');
        return;
      }

      const order = await orderApi.createPaymentOrder({ amount, items: cart, address });
      if (!window.Razorpay) {
        throw new Error('Razorpay checkout script could not load.');
      }

      const rzp = new window.Razorpay({
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        name: 'JewelZip',
        description: 'Jewellery purchase',
        prefill: { name: address.name, email: address.email, contact: address.phone },
        handler: async (response) => {
          try {
            const result = await orderApi.verifyPayment({
              ...response,
              items: cart,
              address,
              amount
            });
            if (!result.verified) {
              showToast('Payment verification failed. Please contact support.', 'error');
              return;
            }
            const saved = {
              id: order.id,
              date: new Date().toISOString(),
              items: cart,
              total: amount,
              status: 'Paid & Confirmed',
              address
            };
            setOrders((old) => [saved, ...old]);
            setCart([]);
            showToast('Payment verified & order confirmed!', 'success');
            navigate('/orders');
          } catch (err) {
            showToast(err.message || 'Payment verification failed.', 'error');
          }
        },
        theme: { color: '#083f3f' }
      });
      rzp.on('payment.failed', () => showToast('Payment failed. Please try again.', 'error'));
      rzp.open();
    } catch (err) {
      showToast(err.message || 'Could not process checkout.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <div className="shop-content">
        <h1 className="page-title">Secure Checkout</h1>
        {!user ? (
          <p className="empty-state">
            Please <Link to="/">sign in</Link> before checkout.
          </p>
        ) : !cart.length ? (
          <p className="empty-state">
            Your cart is empty. <Link to="/collections">Shop now</Link>
          </p>
        ) : (
          <div className="cart-layout">
            <form className="checkout-form" onSubmit={placeOrder}>
              <h3>Delivery Information</h3>
              {[
                ['name', 'Full Name', 'text'],
                ['email', 'Email Address', 'email'],
                ['phone', 'Phone Number', 'tel'],
                ['line', 'Address', 'text'],
                ['city', 'City', 'text'],
                ['state', 'State', 'text'],
                ['pincode', 'PIN Code', 'text']
              ].map(([key, label, type]) => (
                <label key={key}>
                  {label}
                  <input name={key} type={type} value={address[key]} onChange={change} required />
                </label>
              ))}

              <div className="payment-methods">
                <h4>Payment Method</h4>
                <div className="payment-method-options">
                  <button
                    type="button"
                    className={`payment-option ${paymentMethod === 'cod' ? 'active' : ''}`}
                    onClick={() => setPaymentMethod('cod')}
                  >
                    <FaMoneyBillWave /> Cash on Delivery
                  </button>
                  <button
                    type="button"
                    className={`payment-option ${paymentMethod === 'razorpay' ? 'active' : ''}`}
                    onClick={() => setPaymentMethod('razorpay')}
                  >
                    <FaLock /> Razorpay Online
                  </button>
                </div>
              </div>

              <button type="submit" disabled={busy} className="jz-primary-btn full-btn">
                {busy
                  ? 'Processing order...'
                  : paymentMethod === 'cod'
                    ? `Place Order (${money(amount)})`
                    : `Pay ${money(amount)}`}
              </button>
              <small>
                <FaLock /> 100% Secure & Encrypted Checkout
              </small>
            </form>

            <aside className="summary-card">
              <h3>Your Order</h3>
              {cart.map((p) => (
                <p key={p.id}>
                  {p.name} × {p.quantity}
                  <b>{money(p.price * p.quantity)}</b>
                </p>
              ))}
              <hr />
              <p>
                Subtotal <b>{money(total)}</b>
              </p>
              <p>
                Shipping <b>{shipping === 0 ? 'FREE' : '₹99'}</b>
              </p>
              <h3>
                Total <b>{money(amount)}</b>
              </h3>
            </aside>
          </div>
        )}
      </div>
    </Shell>
  );
}

export function Orders() {
  const { orders, user, setUser, logout, refreshOrders, showToast } = useShop();
  const navigate = useNavigate();
  const currentUserName = user?.name || '';
  const [prevUserName, setPrevUserName] = useState(currentUserName);
  const [nameInput, setNameInput] = useState(currentUserName);
  const [saving, setSaving] = useState(false);

  if (currentUserName !== prevUserName) {
    setPrevUserName(currentUserName);
    setNameInput(currentUserName);
  }

  const visibleOrders = useMemo(() => orders || [], [orders]);

  useEffect(() => {
    if (user) {
      refreshOrders();
    }
  }, [user, refreshOrders]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setSaving(true);
    try {
      const res = await authApi.updateProfile({ name: nameInput });
      setUser(res.user);
      showToast(res.message || 'Profile updated!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
    return (
      <Shell>
        <div className="shop-content">
          <div className="empty-state">
            Please <Link to="/">sign in</Link> to view your account and orders.
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="shop-content">
        <div className="account-header-card">
          <div>
            <h1 className="page-title">My Account</h1>
            <p className="account-email">Signed in as {user.email}</p>
          </div>
          <button type="button" className="jz-outline-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <form className="profile-inline-form" onSubmit={handleSaveProfile}>
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your full name"
            required
          />
          <button type="submit" className="jz-primary-btn" disabled={saving}>
            {saving ? 'Saving...' : 'Update Name'}
          </button>
        </form>

        <h2 className="page-title" style={{ marginTop: 36 }}>
          My Orders
        </h2>
        {visibleOrders.length ? (
          visibleOrders.map((o) => (
            <div className="order-card" key={o.id}>
              <b>Order #{o.id}</b>
              <span>{new Date(o.date).toLocaleDateString('en-IN')}</span>
              <strong>
                {money(o.total)} · {o.status}
              </strong>
              {o.items.map((i) => (
                <p key={i.id || i.productId}>
                  {i.name} × {i.quantity}
                </p>
              ))}
            </div>
          ))
        ) : (
          <div className="empty-state">
            No orders yet. <Link to="/collections">Explore jewellery</Link>
          </div>
        )}
      </div>
    </Shell>
  );
}
