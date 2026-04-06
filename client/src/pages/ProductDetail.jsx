import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiShoppingCart, FiArrowLeft, FiPackage,
  FiTruck, FiShield, FiChevronLeft, FiChevronRight
} from 'react-icons/fi';
import API from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './ProductDetail.css';

const StarRating = ({ rating, onRate, readonly = false }) => {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          className={`star-btn ${(hover || rating) >= star ? 'filled' : ''}`}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          onClick={() => !readonly && onRate && onRate(star)}
          disabled={readonly}
          type="button"
        >
          ★
        </button>
      ))}
    </div>
  );
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [activeTab, setActiveTab] = useState('specs');
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data } = await API.get(`/products/${id}`);
        setProduct(data);
      } catch {
        toast.error('Product not found');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (!product || product.stock === 0) return;
    addToCart(product, quantity);
    toast.success(`${quantity}x ${product.name.substring(0, 25)}... added to cart!`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      window.dispatchEvent(new CustomEvent('openAuth'));
      return;
    }
    if (!review.comment.trim()) {
      toast.error('Please write a comment');
      return;
    }
    setSubmittingReview(true);
    try {
      await API.post(`/products/${id}/reviews`, review);
      toast.success('Review submitted!');
      // Refresh product
      const { data } = await API.get(`/products/${id}`);
      setProduct(data);
      setReview({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="loading-spinner" style={{ minHeight: '80vh' }}><div className="spinner" /></div>;
  if (!product) return null;

  const currentPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb-row">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <FiArrowLeft /> Back
          </button>
          <div className="breadcrumb">
            <Link to="/">Home</Link> / <Link to="/products">Products</Link> / <span>{product.name}</span>
          </div>
        </div>

        {/* Product main */}
        <div className="product-main">
          {/* Images */}
          <motion.div
            className="product-images"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="main-image-wrapper">
              <img
                src={product.images[activeImg] || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600'}
                alt={product.name}
                className="main-image"
              />
              {hasDiscount && (
                <div className="img-badge">-{discountPercent}% OFF</div>
              )}
              {product.images.length > 1 && (
                <>
                  <button className="img-nav prev" onClick={() => setActiveImg(p => (p - 1 + product.images.length) % product.images.length)}>
                    <FiChevronLeft />
                  </button>
                  <button className="img-nav next" onClick={() => setActiveImg(p => (p + 1) % product.images.length)}>
                    <FiChevronRight />
                  </button>
                </>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="thumbnails">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    className={`thumb ${activeImg === i ? 'active' : ''}`}
                    onClick={() => setActiveImg(i)}
                  >
                    <img src={img} alt={`${product.name} view ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            className="product-info"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="product-meta-row">
              <span className="detail-brand">{product.brand}</span>
              <span className="detail-category badge badge-cyan">{product.category}</span>
            </div>

            <h1 className="detail-name">{product.name}</h1>

            {/* Rating */}
            {product.numReviews > 0 && (
              <div className="detail-rating">
                <StarRating rating={Math.round(product.rating)} readonly />
                <span className="rating-score">{product.rating?.toFixed(1)}</span>
                <span className="rating-count">({product.numReviews} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="detail-price">
              {hasDiscount && (
                <span className="price-original">${product.price.toFixed(2)}</span>
              )}
              <span className="price-current">${currentPrice.toFixed(2)}</span>
              {hasDiscount && (
                <span className="price-discount badge badge-success">Save ${(product.price - product.discountPrice).toFixed(2)}</span>
              )}
            </div>

            {/* Description */}
            <p className="detail-description">{product.description}</p>

            {/* Stock status */}
            <div className="stock-status">
              <FiPackage />
              {product.stock > 10 ? (
                <span className="in-stock">In Stock ({product.stock} available)</span>
              ) : product.stock > 0 ? (
                <span className="low-stock">Low Stock - Only {product.stock} left!</span>
              ) : (
                <span className="out-stock">Out of Stock</span>
              )}
            </div>

            {/* Quantity + actions */}
            {product.stock > 0 && (
              <div className="quantity-row">
                <div className="quantity-control">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
                </div>
                <div className="action-btns">
                  <button className="btn btn-outline add-cart-btn" onClick={handleAddToCart}>
                    <FiShoppingCart /> Add to Cart
                  </button>
                  <button className="btn btn-primary buy-now-btn" onClick={handleBuyNow}>
                    Buy Now
                  </button>
                </div>
              </div>
            )}

            {/* Trust badges */}
            <div className="trust-badges">
              <div className="trust-item">
                <FiTruck /><span>Free shipping over $100</span>
              </div>
              <div className="trust-item">
                <FiShield /><span>1-year warranty</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Tabs: Specs / Reviews */}
        <div className="product-tabs">
          <div className="tab-nav">
            <button
              className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
              onClick={() => setActiveTab('specs')}
            >
              Specifications
            </button>
            <button
              className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              Reviews ({product.numReviews})
            </button>
          </div>

          {activeTab === 'specs' && (
            <motion.div
              className="specs-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {product.specs && Object.entries(product.specs).length > 0 ? (
                Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="spec-row">
                    <span className="spec-key">{key}</span>
                    <span className="spec-value">{value}</span>
                  </div>
                ))
              ) : (
                <p style={{ color: 'var(--text-secondary)' }}>No specifications available</p>
              )}
            </motion.div>
          )}

          {activeTab === 'reviews' && (
            <motion.div
              className="reviews-section"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Review list */}
              {product.reviews.length > 0 ? (
                <div className="reviews-list">
                  {product.reviews.map((rev, i) => (
                    <div key={i} className="review-card">
                      <div className="review-header">
                        <span className="reviewer-name">{rev.name}</span>
                        <StarRating rating={rev.rating} readonly />
                        <span className="review-date">{new Date(rev.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="review-comment">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-reviews">No reviews yet. Be the first to review!</p>
              )}

              {/* Add review form */}
              <div className="add-review">
                <h3>Write a Review</h3>
                {!user ? (
                  <p>
                    <button className="link-btn" onClick={() => window.dispatchEvent(new CustomEvent('openAuth'))}>
                      Sign in
                    </button>{' '}
                    to write a review
                  </p>
                ) : (
                  <form onSubmit={handleReviewSubmit}>
                    <div className="form-group">
                      <label className="form-label">Rating</label>
                      <StarRating
                        rating={review.rating}
                        onRate={(r) => setReview(prev => ({ ...prev, rating: r }))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Your Review</label>
                      <textarea
                        className="form-input review-textarea"
                        placeholder="Share your experience with this product..."
                        value={review.comment}
                        onChange={(e) => setReview(prev => ({ ...prev, comment: e.target.value }))}
                        rows={4}
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={submittingReview}
                    >
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
