import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  FiArrowRight, FiZap, FiShield, FiTruck, FiStar,
  FiMonitor, FiCpu, FiHardDrive, FiHeadphones
} from 'react-icons/fi';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';
import './Home.css';

// Animated counter component
const Counter = ({ target, suffix = '', prefix = '' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
};

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await API.get('/products?featured=true&limit=6');
        setFeaturedProducts(data.products);
      } catch {
        // Silently fail - show empty state
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const categories = [
    { icon: <FiMonitor />, label: 'Monitors', path: '/products?category=monitor', color: '#6c63ff' },
    { icon: <FiCpu />, label: 'Laptops', path: '/products?category=laptop', color: '#00d4ff' },
    { icon: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>, label: 'Desktops', path: '/products?category=desktop', color: '#ff6b6b' },
    { icon: <FiHardDrive />, label: 'Storage', path: '/products?category=storage', color: '#ffd600' },
    { icon: <FiHeadphones />, label: 'Audio', path: '/products?category=headset', color: '#00e676' },
    { icon: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>, label: 'Components', path: '/products?category=gpu', color: '#ff6b6b' }
  ];

  const stats = [
    { label: 'Products', value: 500, suffix: '+' },
    { label: 'Happy Customers', value: 12000, suffix: '+' },
    { label: 'Brands', value: 50, suffix: '+' },
    { label: 'Countries', value: 20, suffix: '+' }
  ];

  const features = [
    { icon: <FiZap />, title: 'Next-Day Delivery', desc: 'Express shipping available on select items. Get it tomorrow.' },
    { icon: <FiShield />, title: 'Secure Payments', desc: 'Bank-grade encryption for all transactions. Your data is safe.' },
    { icon: <FiTruck />, title: 'Free Shipping', desc: 'Free shipping on orders over $100. No hidden fees.' },
    { icon: <FiStar />, title: 'Premium Quality', desc: '100% genuine products from authorized distributors.' }
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-grid" />
          <div className="hero-glow" />
          <div className="hero-glow-2" />
          {/* Floating particles */}
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 4 + 2}px`,
                height: `${Math.random() * 4 + 2}px`
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.3, 1, 0.3]
              }}
              transition={{
                duration: 3 + Math.random() * 3,
                repeat: Infinity,
                delay: Math.random() * 3
              }}
            />
          ))}
        </div>

        <div className="container hero-content">
          <motion.div
            className="hero-badge"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <FiZap /> Next-Gen Tech Store
          </motion.div>

          <motion.h1
            className="hero-title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <span className="glitch" data-text="Upgrade">Upgrade</span>{' '}
            <br />
            Your Tech{' '}
            <span className="hero-gradient-text">Game</span>
          </motion.h1>

          <motion.p
            className="hero-subtitle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Premium laptops, custom PCs, and cutting-edge accessories.
            <br />
            Engineered for performance. Built for you.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Link to="/products" className="btn btn-primary hero-cta">
              Shop Now <FiArrowRight />
            </Link>
            <Link to="/products?featured=true" className="btn btn-outline">
              View Featured
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="scroll-indicator"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <div className="scroll-line" />
        </motion.div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                className="stat-item"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="stat-value">
                  <Counter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="stat-label">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Find exactly what you're looking for</p>
          </motion.div>
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -5, scale: 1.03 }}
              >
                <Link to={cat.path} className="category-card" style={{ '--cat-color': cat.color }}>
                  <div className="category-icon" style={{ color: cat.color }}>
                    {cat.icon}
                  </div>
                  <span className="category-label">{cat.label}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section">
        <div className="container">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Featured Products</h2>
            <p className="section-subtitle">Our handpicked selection of top performers</p>
          </motion.div>

          {loading ? (
            <div className="loading-spinner"><div className="spinner" /></div>
          ) : featuredProducts.length > 0 ? (
            <div className="products-grid">
              {featuredProducts.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No featured products yet. <Link to="/products">Browse all products</Link></p>
            </div>
          )}

          <div className="section-cta">
            <Link to="/products" className="btn btn-outline">
              View All Products <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Features / Why NexVolt */}
      <section className="why-section">
        <div className="container">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Why NexVolt?</h2>
            <p className="section-subtitle">We put customers at the center of everything</p>
          </motion.div>
          <div className="features-grid">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                className="feature-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="container">
          <motion.div
            className="cta-banner"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="cta-glow" />
            <div className="cta-content">
              <h2>Ready to build your dream setup?</h2>
              <p>Explore over 500+ tech products from top brands. Free shipping over $100.</p>
              <div className="cta-actions">
                <Link to="/products" className="btn btn-primary">
                  Start Shopping <FiArrowRight />
                </Link>
                <Link to="/support" className="btn btn-outline">
                  Get Help
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
