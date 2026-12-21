import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaGem,
  FaGoogle,
  FaLock,
  FaShieldAlt,
  FaStar,
  FaTruck,
  FaUser
} from 'react-icons/fa';
import { authApi } from '../api';
import { useShop } from '../context/ShopContext';
import './CSS/Auth.css';

export default function AuthPage({ mode = 'login' }) {
  const { user, completeAuth, showToast } = useShop();
  const navigate = useNavigate();
  const signup = mode === 'signup';

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const payload = signup
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };

      const data = signup ? await authApi.signup(payload) : await authApi.login(payload);
      await completeAuth(data);
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = () => {
    setError('');
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || clientId === 'your_google_oauth_client_id') {
      const msg = 'Google Sign-In requires a valid VITE_GOOGLE_CLIENT_ID in .env.';
      setError(msg);
      showToast(msg, 'info');
      return;
    }

    if (!window.google?.accounts?.id) {
      setError('Google sign-in script is still loading. Please try again.');
      return;
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          setBusy(true);
          const data = await authApi.googleLogin(response.credential);
          await completeAuth(data);
          navigate('/home');
        } catch (err) {
          setError(err.message || 'Google authentication failed.');
        } finally {
          setBusy(false);
        }
      }
    });
    window.google.accounts.id.prompt();
  };

  return (
    <div className="jz-auth-screen">
      <aside className="jz-auth-showcase">
        <Link to="/home" className="jz-auth-brand">
          <span className="jz-auth-brand-icon">
            <FaGem />
          </span>
          <span className="jz-auth-brand-name">
            Jewel<span>Zip</span>
          </span>
        </Link>

        <div className="jz-auth-showcase-body">
          <div className="jz-auth-visual">
            <img src="/images/n1.jpg" alt="JewelZip signature necklace collection" />
          </div>
          <h2>Timeless Jewellery, Crafted for Every Moment</h2>
          <p>
            Discover certified necklaces, rings, earrings, mangalsutras, and anklets designed to
            bring understated luxury to everyday wear and celebrations.
          </p>
        </div>

        <div className="jz-auth-perks">
          <span className="jz-auth-perk">
            <FaStar /> Certified Quality
          </span>
          <span className="jz-auth-perk">
            <FaTruck /> Free Shipping ₹999+
          </span>
          <span className="jz-auth-perk">
            <FaShieldAlt /> Secure Checkout
          </span>
        </div>
      </aside>

      <main className="jz-auth-panel">
        <div className="jz-auth-card">
          <div className="jz-auth-mobile-brand">
            <FaGem />
            <span>
              Jewel<span>Zip</span>
            </span>
          </div>

          {user && (
            <div className="jz-auth-session-banner">
              <span>Signed in as {user.name}</span>
              <Link to="/home">Continue to Store →</Link>
            </div>
          )}

          <div className="jz-auth-header">
            <h1>{signup ? 'Create Account' : 'Sign In'}</h1>
            <p>
              {signup
                ? 'Join JewelZip to save your wishlist and track orders.'
                : 'Enter your email and password to access your account.'}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {signup && (
              <div className="jz-auth-field">
                <label htmlFor="auth-name">Full Name</label>
                <div className="jz-auth-input-wrap">
                  <FaUser className="jz-auth-input-icon" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter your full name"
                  />
                </div>
              </div>
            )}

            <div className="jz-auth-field">
              <label htmlFor="auth-email">Email Address</label>
              <div className="jz-auth-input-wrap">
                <FaEnvelope className="jz-auth-input-icon" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="jz-auth-field">
              <label htmlFor="auth-password">Password</label>
              <div className="jz-auth-input-wrap">
                <FaLock className="jz-auth-input-icon" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  minLength={6}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  className="jz-auth-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {error && <div className="jz-auth-error">{error}</div>}

            <button type="submit" className="jz-auth-submit" disabled={busy}>
              {busy ? 'Please wait...' : signup ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="jz-auth-divider">or</div>

          <button
            type="button"
            className="jz-auth-google"
            onClick={handleGoogleLogin}
            disabled={busy}
          >
            <FaGoogle /> Continue with Google
          </button>

          <div className="jz-auth-footer-links">
            <span>
              {signup ? 'Already have an account? ' : 'New to JewelZip? '}
              <Link to={signup ? '/' : '/signup'}>{signup ? 'Sign In' : 'Create Account'}</Link>
            </span>
            <Link to="/home" className="jz-auth-guest-link">
              Browse Jewellery Store →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
