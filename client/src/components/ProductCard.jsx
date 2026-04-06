import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiShoppingCart, FiEye, FiStar } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const currentPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) {
      toast.error('Out of stock!');
      return;
    }
    addToCart(product, 1);
    toast.success(`${product.name.substring(0, 30)}... added to cart!`);
  };

  return (
    <motion.div
      className="product-card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
    >
      {/* Badges */}
      <div className="product-badges">
        {product.featured && <span className="badge badge-primary">Featured</span>}
        {hasDiscount && <span className="badge badge-error">-{discountPercent}%</span>}
        {product.stock === 0 && <span className="badge badge-warning">Out of Stock</span>}
        {product.stock > 0 && product.stock <= product.lowStockThreshold && (
          <span className="badge badge-warning">Low Stock</span>
        )}
      </div>

      {/* Image */}
      <Link to={`/products/${product._id}`} className="product-image-wrapper">
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400'}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        <div className="product-overlay">
          <button className="overlay-btn" onClick={() => navigate(`/products/${product._id}`)}>
            <FiEye /> Quick View
          </button>
        </div>
      </Link>

      {/* Content */}
      <div className="product-content">
        <div className="product-meta">
          <span className="product-brand">{product.brand}</span>
          <span className="product-category">{product.category}</span>
        </div>
        <Link to={`/products/${product._id}`} className="product-name">
          {product.name}
        </Link>

        {/* Rating */}
        {product.numReviews > 0 && (
          <div className="product-rating">
            <FiStar className="star-icon" />
            <span>{product.rating?.toFixed(1)}</span>
            <span className="review-count">({product.numReviews})</span>
          </div>
        )}

        {/* Price */}
        <div className="product-price">
          {hasDiscount && (
            <span className="price-original">${product.price.toFixed(2)}</span>
          )}
          <span className="price-current">${currentPrice.toFixed(2)}</span>
        </div>

        {/* Add to cart */}
        <button
          className={`add-to-cart-btn ${product.stock === 0 ? 'disabled' : ''}`}
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        >
          <FiShoppingCart />
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;
