import { useState } from 'react';
import { Container, Nav, Navbar } from 'react-bootstrap';
import { NavLink, Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FaTruck,
  FaStar,
  FaPhoneAlt,
  FaEnvelope,
  FaSearch,
  FaTimes,
  FaUser,
  FaHeart,
  FaShoppingCart,
  FaGem
} from 'react-icons/fa';
import { useShop } from '../context/ShopContext';
import '../Components/CSS/Header.css';

export default function Header() {
  const [params] = useSearchParams();
  const urlSearch = params.get('search') || '';
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [search, setSearch] = useState(urlSearch);
  const { wishlist, cartCount, user } = useShop();
  const navigate = useNavigate();

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearch(urlSearch);
  }

  const submit = (e) => {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/collections?search=${encodeURIComponent(q)}` : '/collections');
  };

  const clearSearch = () => {
    setSearch('');
    navigate('/collections');
  };

  return (
    <header className="jz-header">
      <div className="jz-topbar">
        <Container fluid className="jz-topbar-inner">
          <span>
            <FaTruck /> Free Shipping on Orders Above ₹999
          </span>
          <span>
            <FaStar /> 100% Authentic & Certified Jewellery
          </span>
          <div className="jz-contact">
            <span>
              <FaPhoneAlt /> +91 98765 43210
            </span>
            <span>
              <FaEnvelope /> support@jewelzip.com
            </span>
          </div>
        </Container>
      </div>

      <Navbar expand="lg" className="jz-navbar">
        <Container fluid className="jz-nav-inner">
          <Navbar.Brand as={NavLink} to="/home" className="jz-logo">
            <FaGem className="jz-logo-gem" />
            <div>
              Jewel<span>Zip</span>
            </div>
            <small>Shine Every Moment</small>
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="jz-nav" />

          <Navbar.Collapse id="jz-nav">
            <Nav className="jz-links">
              <Nav.Link as={NavLink} to="/home" end>
                Home
              </Nav.Link>
              <Nav.Link as={NavLink} to="/about">
                About
              </Nav.Link>
              <Nav.Link as={NavLink} to="/contact">
                Contact Us
              </Nav.Link>
              <Nav.Link as={NavLink} to="/collections">
                Collections
              </Nav.Link>
            </Nav>

            <div className="jz-actions">
              <form className="jz-search-box" onSubmit={submit}>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search rings, necklaces..."
                  aria-label="Search jewellery"
                />
                {search && (
                  <button
                    type="button"
                    className="jz-search-clear"
                    onClick={clearSearch}
                    aria-label="Clear search"
                  >
                    <FaTimes />
                  </button>
                )}
                <button type="submit" className="jz-search-submit" aria-label="Search">
                  <FaSearch />
                </button>
              </form>

              <Link
                to={user ? '/account' : '/'}
                className="jz-action-icon"
                title={user ? `${user.name} (Account)` : 'Login'}
                aria-label={user ? 'Account' : 'Login'}
              >
                <FaUser />
              </Link>

              <Link to="/wishlist" className="jz-action-icon" aria-label="Wishlist">
                <FaHeart />
                <small>{wishlist.length}</small>
              </Link>

              <Link to="/cart" className="jz-action-icon" aria-label="Shopping cart">
                <FaShoppingCart />
                <small>{cartCount}</small>
              </Link>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  );
}
