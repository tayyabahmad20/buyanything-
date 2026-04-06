import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiFilter, FiX, FiChevronDown } from 'react-icons/fi';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';
import './Products.css';

const CATEGORIES = [
  'all', 'laptop', 'desktop', 'monitor', 'keyboard', 'mouse',
  'headset', 'gpu', 'cpu', 'ram', 'storage', 'networking', 'accessories'
];

const SORT_OPTIONS = [
  { value: 'default', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating', label: 'Top Rated' }
];

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filterOpen, setFilterOpen] = useState(false);

  // Filter state
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'all',
    sort: searchParams.get('sort') || 'default',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    page: parseInt(searchParams.get('page')) || 1
  });
  const [searchInput, setSearchInput] = useState(filters.search);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category !== 'all') params.append('category', filters.category);
      if (filters.sort !== 'default') params.append('sort', filters.sort);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      params.append('page', filters.page);
      params.append('limit', 12);

      const { data } = await API.get(`/products?${params.toString()}`);
      setProducts(data.products);
      setPagination(data.pagination);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Sync URL with filters
  useEffect(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.category !== 'all') params.category = filters.category;
    if (filters.sort !== 'default') params.sort = filters.sort;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.page > 1) params.page = filters.page;
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: key === 'page' ? value : 1 }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateFilter('search', searchInput);
  };

  const clearFilters = () => {
    setFilters({ search: '', category: 'all', sort: 'default', minPrice: '', maxPrice: '', page: 1 });
    setSearchInput('');
  };

  const hasActiveFilters = filters.search || filters.category !== 'all' ||
    filters.sort !== 'default' || filters.minPrice || filters.maxPrice;

  return (
    <div className="products-page">
      {/* Page header */}
      <div className="products-header">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="breadcrumb">
              <Link to="/">Home</Link> / <span>Products</span>
            </div>
            <h1 className="page-title">
              {filters.category !== 'all'
                ? `${filters.category.charAt(0).toUpperCase() + filters.category.slice(1)}s`
                : 'All Products'}
            </h1>
            <p className="page-sub">
              {!loading && `${pagination.total} products found`}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container">
        <div className="products-layout">
          {/* Sidebar filters */}
          <aside className={`filters-sidebar ${filterOpen ? 'mobile-open' : ''}`}>
            <div className="sidebar-header">
              <h3>Filters</h3>
              {hasActiveFilters && (
                <button className="clear-filters" onClick={clearFilters}>
                  <FiX /> Clear All
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="filter-section">
              <h4>Category</h4>
              <div className="category-filter">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    className={`cat-btn ${filters.category === cat ? 'active' : ''}`}
                    onClick={() => updateFilter('category', cat)}
                  >
                    {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Price range */}
            <div className="filter-section">
              <h4>Price Range</h4>
              <div className="price-inputs">
                <input
                  type="number"
                  placeholder="Min $"
                  value={filters.minPrice}
                  onChange={e => updateFilter('minPrice', e.target.value)}
                  className="form-input price-input"
                  min="0"
                />
                <span>—</span>
                <input
                  type="number"
                  placeholder="Max $"
                  value={filters.maxPrice}
                  onChange={e => updateFilter('maxPrice', e.target.value)}
                  className="form-input price-input"
                  min="0"
                />
              </div>
            </div>

            {/* Mobile close */}
            <button className="sidebar-close mobile-only" onClick={() => setFilterOpen(false)}>
              <FiX /> Close Filters
            </button>
          </aside>

          {/* Main content */}
          <div className="products-main">
            {/* Toolbar */}
            <div className="products-toolbar">
              <form className="search-form" onSubmit={handleSearch}>
                <FiSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  className="search-input"
                />
                {searchInput && (
                  <button type="button" className="search-clear" onClick={() => { setSearchInput(''); updateFilter('search', ''); }}>
                    <FiX />
                  </button>
                )}
              </form>

              <div className="toolbar-right">
                <div className="sort-wrapper">
                  <select
                    value={filters.sort}
                    onChange={e => updateFilter('sort', e.target.value)}
                    className="sort-select"
                  >
                    {SORT_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <FiChevronDown className="sort-chevron" />
                </div>

                <button
                  className="filter-toggle mobile-only"
                  onClick={() => setFilterOpen(true)}
                >
                  <FiFilter /> Filters
                </button>
              </div>
            </div>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="active-filters">
                {filters.search && (
                  <span className="filter-chip">
                    "{filters.search}"
                    <button onClick={() => { updateFilter('search', ''); setSearchInput(''); }}><FiX /></button>
                  </span>
                )}
                {filters.category !== 'all' && (
                  <span className="filter-chip">
                    {filters.category}
                    <button onClick={() => updateFilter('category', 'all')}><FiX /></button>
                  </span>
                )}
                {(filters.minPrice || filters.maxPrice) && (
                  <span className="filter-chip">
                    ${filters.minPrice || 0} - ${filters.maxPrice || '∞'}
                    <button onClick={() => setFilters(prev => ({ ...prev, minPrice: '', maxPrice: '' }))}><FiX /></button>
                  </span>
                )}
              </div>
            )}

            {/* Products grid */}
            {loading ? (
              <div className="loading-spinner"><div className="spinner" /></div>
            ) : products.length > 0 ? (
              <AnimatePresence mode="wait">
                <motion.div
                  className="products-grid-main"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  key={JSON.stringify(filters)}
                >
                  {products.map(product => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="no-products">
                <div className="no-products-icon">🔍</div>
                <h3>No products found</h3>
                <p>Try adjusting your filters or search query</p>
                <button className="btn btn-outline" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {!loading && pagination.pages > 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  disabled={filters.page === 1}
                  onClick={() => updateFilter('page', filters.page - 1)}
                >
                  Previous
                </button>
                {[...Array(pagination.pages)].map((_, i) => (
                  <button
                    key={i + 1}
                    className={`page-btn ${filters.page === i + 1 ? 'active' : ''}`}
                    onClick={() => updateFilter('page', i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  className="page-btn"
                  disabled={filters.page === pagination.pages}
                  onClick={() => updateFilter('page', filters.page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter overlay */}
      {filterOpen && (
        <div className="filter-overlay mobile-only" onClick={() => setFilterOpen(false)} />
      )}
    </div>
  );
};

export default Products;
