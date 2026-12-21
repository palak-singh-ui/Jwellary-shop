import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import Header from '../Components/Header';
import Footer from '../Components/Footer';
import { productApi } from '../api';
import { categories as fallbackCategories } from '../data';
import '../Pages/CSS/Home.css';

const Home = () => {
  const [collections, setCollections] = useState([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await productApi.getCategories();
        if (active && Array.isArray(res.categories)) {
          setCollections(res.categories);
          return;
        }
      } catch {
        // Fallback to local categories if backend is offline
      }
      if (active) {
        setCollections(
          fallbackCategories.map((c) => ({
            ...c,
            description: `Explore our curated ${c.title.toLowerCase()} collection`
          }))
        );
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Header />

      <div className="home-container">
        <section className="jz-hero">
          <video className="jz-hero-video" autoPlay muted loop playsInline>
            <source src="/videos/hero.mp4" type="video/mp4" />
          </video>

          <div className="jz-hero-overlay"></div>

          <div className="jz-hero-content">
            <p>TIMELESS ELEGANCE</p>
            <h1>Jewellery That Defines You</h1>
            <span>Discover jewellery that makes every moment special.</span>
            <div className="shopnow-btn">
              <Link to="/collections" className="home-shop-link">
                SHOP NOW <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>

        <section className="our-collections">
          <div className="collection-heading">
            <p>EXPLORE OUR WORLD</p>
            <Link to="/collections">Our Collections</Link>
            <br />
            <span>Discover jewellery that reflects your style</span>
          </div>

          <div className="collection-card">
            {collections?.map((item) => (
              <Link
                to={`/collections?category=${encodeURIComponent(item.name)}`}
                className="collection"
                key={item.name || item.id}
              >
                <div className="collection-image">
                  <img src={item.image} alt={item.title || item.name} />
                </div>

                <div className="collection-info">
                  <h3>{item.title || item.name}</h3>
                  <p>{item.description}</p>
                  <span>Explore Collection →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
};

export default Home;
