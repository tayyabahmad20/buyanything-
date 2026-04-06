import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiGrid, FiPackage, FiShoppingBag, FiUsers,
  FiBarChart2, FiLogOut, FiMenu, FiX, FiZap,
  FiAlertTriangle, FiDollarSign, FiTrendingUp, FiTrendingDown
} from 'react-icons/fi';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

// ── Sub-pages ────────────────────────────────────────────────
const Overview = () => {
  const [data, setData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, chartRes] = await Promise.all([
          API.get('/analytics/dashboard'),
          API.get('/analytics/sales-chart')
        ]);
        setData(dashRes.data);
        setChartData(chartRes.data);
      } catch {
        toast.error('Error loading dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!data) return null;

  const { stats, recentOrders, ordersByStatus } = data;

  const statCards = [
    {
      icon: <FiDollarSign />,
      label: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: `This month: $${stats.monthlyRevenue.toFixed(2)}`,
      growth: stats.revenueGrowth,
      color: 'var(--secondary)'
    },
    {
      icon: <FiShoppingBag />,
      label: 'Total Orders',
      value: stats.totalOrders.toLocaleString(),
      sub: `This month: ${stats.monthlyOrders}`,
      color: 'var(--primary)'
    },
    {
      icon: <FiUsers />,
      label: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      sub: `This month: ${stats.monthlyUsers} new`,
      color: '#ff6b6b'
    },
    {
      icon: <FiPackage />,
      label: 'Products',
      value: stats.totalProducts.toLocaleString(),
      sub: stats.lowStockProducts > 0 ? `⚠️ ${stats.lowStockProducts} low stock` : 'All stocked',
      color: '#ffd600',
      alert: stats.lowStockProducts > 0
    }
  ];

  return (
    <div className="admin-overview">
      {/* Stat cards */}
      <div className="stat-cards">
        {statCards.map((card, i) => (
          <motion.div
            key={i}
            className={`stat-card ${card.alert ? 'alert-card' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <div className="stat-card-icon" style={{ color: card.color, background: `${card.color}20` }}>
              {card.icon}
            </div>
            <div className="stat-card-info">
              <div className="stat-card-value">{card.value}</div>
              <div className="stat-card-label">{card.label}</div>
              <div className={`stat-card-sub ${card.alert ? 'text-warning' : ''}`}>{card.sub}</div>
            </div>
            {card.growth !== undefined && (
              <div className={`stat-growth ${card.growth >= 0 ? 'positive' : 'negative'}`}>
                {card.growth >= 0 ? <FiTrendingUp /> : <FiTrendingDown />}
                {Math.abs(card.growth)}%
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="charts-row">
        {/* Revenue chart */}
        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="chart-title">Revenue (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#a0a0c0', fontSize: 11 }} />
              <YAxis tick={{ fill: '#a0a0c0', fontSize: 11 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: '#111130', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 8, color: '#fff' }}
                formatter={v => [`$${v.toFixed(2)}`, 'Revenue']}
              />
              <Line type="monotone" dataKey="revenue" stroke="#6c63ff" strokeWidth={2} dot={{ fill: '#6c63ff', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Orders chart */}
        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="chart-title">Orders (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#a0a0c0', fontSize: 11 }} />
              <YAxis tick={{ fill: '#a0a0c0', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#111130', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 8, color: '#fff' }}
              />
              <Bar dataKey="orders" fill="#00d4ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Bottom row */}
      <div className="bottom-row">
        {/* Recent orders */}
        <motion.div
          className="table-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="table-card-header">
            <h3>Recent Orders</h3>
            <Link to="/admin/orders" className="view-all-link">View All</Link>
          </div>
          <div className="mini-table">
            {recentOrders.map(order => (
              <div key={order._id} className="mini-table-row">
                <div className="mini-table-cell">
                  <span className="order-id">#{order._id.slice(-6).toUpperCase()}</span>
                  <span className="order-user">{order.user?.name}</span>
                </div>
                <div className="mini-table-cell">
                  <span className={`status-badge status-${order.orderStatus}`}>{order.orderStatus}</span>
                </div>
                <div className="mini-table-cell amount">${order.totalAmount?.toFixed(2)}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Order status breakdown */}
        <motion.div
          className="table-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="table-card-title">Order Status</h3>
          <div className="status-breakdown">
            {Object.entries(ordersByStatus).map(([status, count]) => (
              <div key={status} className="status-row">
                <span className={`status-badge status-${status}`}>{status}</span>
                <div className="status-bar-wrapper">
                  <div
                    className="status-bar"
                    style={{
                      width: `${(count / stats.totalOrders * 100) || 0}%`,
                      background: status === 'delivered' ? 'var(--success)'
                        : status === 'cancelled' ? 'var(--error)'
                        : status === 'processing' ? 'var(--warning)'
                        : 'var(--primary)'
                    }}
                  />
                </div>
                <span className="status-count">{count}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// ── Products Management ──────────────────────────────────────
const ProductsAdmin = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '', description: '', price: '', discountPrice: '',
    category: 'laptop', brand: '', stock: '', featured: false,
    images: ['']
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/products?limit=50');
      setProducts(data.products);
    } catch {
      toast.error('Error loading products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const openModal = (product = null) => {
    if (product) {
      setEditing(product._id);
      setForm({
        name: product.name,
        description: product.description,
        price: product.price,
        discountPrice: product.discountPrice || '',
        category: product.category,
        brand: product.brand,
        stock: product.stock,
        featured: product.featured,
        images: product.images.length > 0 ? product.images : ['']
      });
    } else {
      setEditing(null);
      setForm({ name: '', description: '', price: '', discountPrice: '', category: 'laptop', brand: '', stock: '', featured: false, images: [''] });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, images: form.images.filter(Boolean) };
      if (editing) {
        await API.put(`/products/${editing}`, payload);
        toast.success('Product updated!');
      } else {
        await API.post('/products', payload);
        toast.success('Product created!');
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await API.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch {
      toast.error('Error deleting product');
    }
  };

  return (
    <div className="admin-section">
      <div className="section-toolbar">
        <h2>Products <span className="count-badge">{products.length}</span></h2>
        <button className="btn btn-primary btn-sm" onClick={() => openModal()}>
          + Add Product
        </button>
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product._id}>
                  <td>
                    <div className="product-cell">
                      <img
                        src={product.images?.[0] || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=60'}
                        alt={product.name}
                        className="product-cell-img"
                      />
                      <div>
                        <div className="product-cell-name">{product.name.substring(0, 40)}{product.name.length > 40 ? '…' : ''}</div>
                        <div className="product-cell-brand">{product.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-primary">{product.category}</span></td>
                  <td>
                    <div>${product.price.toFixed(2)}</div>
                    {product.discountPrice > 0 && (
                      <div className="discount-price-cell">${product.discountPrice.toFixed(2)}</div>
                    )}
                  </td>
                  <td>
                    <span className={`stock-cell ${product.stock <= product.lowStockThreshold ? 'low' : ''}`}>
                      {product.stock <= product.lowStockThreshold && <FiAlertTriangle />} {product.stock}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${product.isActive ? 'badge-success' : 'badge-error'}`}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="action-cell">
                      <button className="action-btn edit-btn" onClick={() => openModal(product)}>Edit</button>
                      <button className="action-btn delete-btn" onClick={() => handleDelete(product._id, product.name)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="admin-modal-overlay" onClick={e => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3>{editing ? 'Edit Product' : 'Add Product'}</h3>
              <button className="modal-close-btn" onClick={() => setModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} className="admin-modal-form">
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input" rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} required />
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Price ($)</label>
                  <input type="number" step="0.01" className="form-input" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount Price ($)</label>
                  <input type="number" step="0.01" className="form-input" value={form.discountPrice} onChange={e => setForm(p => ({ ...p, discountPrice: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock</label>
                  <input type="number" className="form-input" value={form.stock} onChange={e => setForm(p => ({ ...p, stock: e.target.value }))} required />
                </div>
              </div>
              <div className="form-grid-2-equal">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-input" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                    {['laptop','desktop','monitor','keyboard','mouse','headset','gpu','cpu','ram','storage','networking','accessories'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input className="form-input" value={form.brand} onChange={e => setForm(p => ({ ...p, brand: e.target.value }))} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input className="form-input" placeholder="https://..." value={form.images[0] || ''} onChange={e => setForm(p => ({ ...p, images: [e.target.value] }))} />
              </div>
              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input type="checkbox" checked={form.featured} onChange={e => setForm(p => ({ ...p, featured: e.target.checked }))} />
                  <span>Featured product</span>
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editing ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Orders Management ────────────────────────────────────────
const OrdersAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/orders?limit=50');
        setOrders(data.orders);
      } catch {
        toast.error('Error loading orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await API.put(`/orders/${orderId}/status`, { orderStatus: status });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: status } : o));
      toast.success('Order status updated');
    } catch {
      toast.error('Error updating status');
    }
  };

  return (
    <div className="admin-section">
      <div className="section-toolbar">
        <h2>Orders <span className="count-badge">{orders.length}</span></h2>
      </div>
      {loading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Payment</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td className="mono">#{order._id.slice(-6).toUpperCase()}</td>
                  <td>
                    <div>{order.user?.name}</div>
                    <div className="text-muted">{order.user?.email}</div>
                  </td>
                  <td>{order.items?.length} items</td>
                  <td>
                    <div className="capitalize">{order.paymentMethod}</div>
                    <span className={`badge badge-${order.paymentStatus === 'paid' ? 'success' : order.paymentStatus === 'failed' ? 'error' : 'warning'}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="amount">${order.totalAmount?.toFixed(2)}</td>
                  <td>
                    <span className={`status-badge status-${order.orderStatus}`}>{order.orderStatus}</span>
                  </td>
                  <td className="text-muted">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select
                      className="status-select"
                      value={order.orderStatus}
                      onChange={e => updateStatus(order._id, e.target.value)}
                    >
                      {['pending','confirmed','processing','shipped','delivered','cancelled'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ── Users Management ─────────────────────────────────────────
const UsersAdmin = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get('/users?limit=50');
        setUsers(data.users);
      } catch {
        toast.error('Error loading users');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const updateRole = async (userId, role) => {
    try {
      await API.put(`/users/${userId}`, { role });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role } : u));
      toast.success('User role updated');
    } catch {
      toast.error('Error updating role');
    }
  };

  const toggleStatus = async (userId, isActive) => {
    try {
      if (!isActive) {
        await API.delete(`/users/${userId}`);
      } else {
        await API.put(`/users/${userId}`, { isActive: true });
      }
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive } : u));
      toast.success(`User ${isActive ? 'activated' : 'deactivated'}`);
    } catch {
      toast.error('Error updating user');
    }
  };

  return (
    <div className="admin-section">
      <div className="section-toolbar">
        <h2>Users <span className="count-badge">{users.length}</span></h2>
      </div>
      {loading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id}>
                  <td className="font-semibold">{user.name}</td>
                  <td className="text-muted">{user.email}</td>
                  <td>
                    <span className={`badge ${user.role === 'admin' ? 'badge-primary' : 'badge-cyan'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${user.isActive ? 'badge-success' : 'badge-error'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-muted">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-cell">
                      <select
                        className="role-select"
                        value={user.role}
                        onChange={e => updateRole(user._id, e.target.value)}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button
                        className={`action-btn ${user.isActive ? 'delete-btn' : 'edit-btn'}`}
                        onClick={() => toggleStatus(user._id, !user.isActive)}
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ── Main Admin Dashboard ─────────────────────────────────────
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/admin', label: 'Overview', icon: <FiGrid />, exact: true },
    { to: '/admin/products', label: 'Products', icon: <FiPackage /> },
    { to: '/admin/orders', label: 'Orders', icon: <FiShoppingBag /> },
    { to: '/admin/users', label: 'Users', icon: <FiUsers /> },
    { to: '/admin/analytics', label: 'Analytics', icon: <FiBarChart2 /> }
  ];

  const isActive = (path, exact) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <FiZap className="brand-icon" />
          <span>NexVolt</span>
          <span className="admin-tag">ADMIN</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`sidebar-nav-item ${isActive(item.to, item.exact) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">Administrator</div>
            </div>
          </div>
          <button className="logout-sidebar-btn" onClick={() => { logout(); navigate('/'); }}>
            <FiLogOut />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="admin-main">
        {/* Topbar */}
        <div className="admin-topbar">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <FiX /> : <FiMenu />}
          </button>
          <div className="topbar-title">
            {navItems.find(i => isActive(i.to, i.exact))?.label || 'Dashboard'}
          </div>
          <Link to="/" className="topbar-store-link">← Back to Store</Link>
        </div>

        {/* Page content */}
        <div className="admin-content">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/products" element={<ProductsAdmin />} />
            <Route path="/orders" element={<OrdersAdmin />} />
            <Route path="/users" element={<UsersAdmin />} />
            <Route path="/analytics" element={<Overview />} />
          </Routes>
        </div>
      </main>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
};

export default AdminDashboard;
