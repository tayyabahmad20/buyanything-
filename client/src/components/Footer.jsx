import React from 'react';
import { Link } from 'react-router-dom';
import { FiZap, FiGithub, FiTwitter, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-glow" />
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <FiZap className="footer-logo-icon" />
              <span>NexVolt</span>
            </div>
            <p className="footer-tagline">
              Next-generation tech for forward thinkers. Premium laptops, PCs, and accessories.
            </p>
            <div className="footer-social">
              <a href="#!" aria-label="GitHub"><FiGithub /></a>
              <a href="#!" aria-label="Twitter"><FiTwitter /></a>
              <a href="mailto:support@nexvolt.com" aria-label="Email"><FiMail /></a>
            </div>
          </div>

          {/* Shop */}
          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><Link to="/products?category=laptop">Laptops</Link></li>
              <li><Link to="/products?category=desktop">Desktops</Link></li>
              <li><Link to="/products?category=gpu">Graphics Cards</Link></li>
              <li><Link to="/products?category=monitor">Monitors</Link></li>
              <li><Link to="/products?category=accessories">Accessories</Link></li>
              <li><Link to="/products?featured=true">Featured</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="footer-col">
            <h4>Support</h4>
            <ul>
              <li><Link to="/support">FAQ & Help</Link></li>
              <li><Link to="/support#contact">Contact Us</Link></li>
              <li><a href="#!">Shipping Policy</a></li>
              <li><a href="#!">Return Policy</a></li>
              <li><a href="#!">Warranty</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="footer-col">
            <h4>Contact</h4>
            <ul>
              <li>
                <FiMail />
                <a href="mailto:support@nexvolt.com">support@nexvolt.com</a>
              </li>
              <li>
                <FiPhone />
                <span>+1 (800) NEX-VOLT</span>
              </li>
              <li>
                <FiMapPin />
                <span>Tech Hub, Silicon Valley, CA</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} NexVolt. All rights reserved.</p>
          <div className="footer-payments">
            <span>We accept:</span>
            <span className="payment-badge">Visa</span>
            <span className="payment-badge">MasterCard</span>
            <span className="payment-badge">PayPal</span>
            <span className="payment-badge">JazzCash</span>
            <span className="payment-badge">EasyPaisa</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
