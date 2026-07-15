import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiGrid, FiBook, FiUsers, FiPackage, FiLayers, FiPlus, FiEdit2, FiTrash2, FiX, FiDollarSign, FiTrendingUp, FiShoppingBag } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';
import Loading from '../components/Loading';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: FiGrid },
  { id: 'books', label: 'Books', icon: FiBook },
  { id: 'categories', label: 'Categories', icon: FiLayers },
  { id: 'orders', label: 'Orders', icon: FiPackage },
  { id: 'users', label: 'Users', icon: FiUsers },
];

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchAllData();
  }, [activeTab]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const promises = [];
      if (activeTab === 'dashboard') promises.push(api.get('/orders/admin/stats').then((r) => setStats(r.data)));
      if (activeTab === 'books' || activeTab === 'dashboard') promises.push(api.get('/books?limit=100').then((r) => setBooks(r.data.books)));
      if (activeTab === 'categories' || activeTab === 'books') promises.push(api.get('/categories').then((r) => setCategories(r.data)));
      if (activeTab === 'orders' || activeTab === 'dashboard') promises.push(api.get('/orders/admin/all').then((r) => setOrders(r.data)));
      if (activeTab === 'users') promises.push(api.get('/admin/users').then((r) => setUsers(r.data)));
      await Promise.all(promises);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Book CRUD
  const openBookModal = (book = null) => {
    setEditItem(book);
    setFormData(book ? { ...book, category: book.category?._id || '' } : { title: '', author: '', category: '', description: '', price: '', discount: 0, stock: 0, coverImage: '', isbn: '', publisher: '', language: 'English', pages: 0, isFeatured: false, isBestSeller: false, isNewArrival: false });
    setShowModal(true);
  };

  const saveBook = async () => {
    try {
      if (editItem) {
        await api.put(`/books/${editItem._id}`, formData);
        toast.success('Book updated!');
      } else {
        await api.post('/books', formData);
        toast.success('Book created!');
      }
      setShowModal(false);
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const deleteBook = async (id) => {
    if (!confirm('Delete this book?')) return;
    try {
      await api.delete(`/books/${id}`);
      toast.success('Book deleted');
      fetchAllData();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  // Category CRUD
  const openCategoryModal = (cat = null) => {
    setEditItem(cat);
    setFormData(cat || { name: '', description: '', icon: 'FiBook' });
    setShowModal(true);
  };

  const saveCategory = async () => {
    try {
      if (editItem) {
        await api.put(`/categories/${editItem._id}`, formData);
        toast.success('Category updated!');
      } else {
        await api.post('/categories', formData);
        toast.success('Category created!');
      }
      setShowModal(false);
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const deleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      fetchAllData();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  // Order status update
  const updateOrderStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success('Order status updated');
      fetchAllData();
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  // User role update
  const updateUserRole = async (id, role) => {
    try {
      await api.put(`/admin/users/${id}`, { role });
      toast.success('User updated');
      fetchAllData();
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      fetchAllData();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Admin Panel</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-56 flex-shrink-0">
          <div className="glass-card p-3 flex lg:flex-col gap-2 overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                  activeTab === id ? 'bg-primary-600 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`}
              >
                <Icon /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {loading ? <Loading /> : (
            <>
              {/* Dashboard */}
              {activeTab === 'dashboard' && stats && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: FiDollarSign, color: 'from-green-500 to-emerald-600' },
                      { label: 'Total Orders', value: stats.totalOrders, icon: FiShoppingBag, color: 'from-blue-500 to-blue-600' },
                      { label: 'Total Books', value: stats.totalBooks, icon: FiBook, color: 'from-purple-500 to-purple-600' },
                      { label: 'Total Users', value: stats.totalUsers, icon: FiUsers, color: 'from-orange-500 to-orange-600' },
                    ].map((stat) => (
                      <div key={stat.label} className="glass-card p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                            <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{stat.value}</p>
                          </div>
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                            <stat.icon className="text-white text-xl" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="glass-card p-6">
                    <h3 className="font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                      <FiTrendingUp /> Recent Orders
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-slate-700">
                            <th className="pb-3">Order ID</th>
                            <th className="pb-3">Customer</th>
                            <th className="pb-3">Total</th>
                            <th className="pb-3">Status</th>
                            <th className="pb-3">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.slice(0, 5).map((order) => (
                            <tr key={order._id} className="border-b dark:border-slate-700/50">
                              <td className="py-3 font-mono text-xs dark:text-gray-300">#{order._id.slice(-8)}</td>
                              <td className="py-3 dark:text-gray-300">{order.user?.name}</td>
                              <td className="py-3 font-medium dark:text-white">${order.totalAmount.toFixed(2)}</td>
                              <td className="py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${statusColors[order.status]}`}>{order.status}</span></td>
                              <td className="py-3 text-gray-500 dark:text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Books Management */}
              {activeTab === 'books' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold dark:text-white">Books ({books.length})</h2>
                    <button onClick={() => openBookModal()} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition text-sm">
                      <FiPlus /> Add Book
                    </button>
                  </div>
                  <div className="glass-card overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-slate-700">
                          <th className="pb-3 p-3">Book</th>
                          <th className="pb-3">Author</th>
                          <th className="pb-3">Price</th>
                          <th className="pb-3">Stock</th>
                          <th className="pb-3">Rating</th>
                          <th className="pb-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {books.map((book) => (
                          <tr key={book._id} className="border-b dark:border-slate-700/50">
                            <td className="py-3 p-3 flex items-center gap-3">
                              <img src={book.coverImage} alt="" className="w-10 h-14 rounded object-cover" />
                              <span className="dark:text-white font-medium truncate max-w-[200px]">{book.title}</span>
                            </td>
                            <td className="py-3 dark:text-gray-300">{book.author}</td>
                            <td className="py-3 dark:text-white font-medium">${book.price}</td>
                            <td className="py-3 dark:text-gray-300">{book.stock}</td>
                            <td className="py-3 dark:text-gray-300">{book.rating}</td>
                            <td className="py-3">
                              <div className="flex gap-2">
                                <button onClick={() => openBookModal(book)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition">
                                  <FiEdit2 />
                                </button>
                                <button onClick={() => deleteBook(book._id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition">
                                  <FiTrash2 />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Categories */}
              {activeTab === 'categories' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold dark:text-white">Categories ({categories.length})</h2>
                    <button onClick={() => openCategoryModal()} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition text-sm">
                      <FiPlus /> Add Category
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categories.map((cat) => (
                      <div key={cat._id} className="glass-card p-4 flex items-center justify-between">
                        <div>
                          <h3 className="font-medium dark:text-white">{cat.name}</h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{cat.description}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => openCategoryModal(cat)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition">
                            <FiEdit2 />
                          </button>
                          <button onClick={() => deleteCategory(cat._id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition">
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Orders */}
              {activeTab === 'orders' && (
                <div className="glass-card overflow-x-auto">
                  <h2 className="text-xl font-bold dark:text-white mb-4">All Orders ({orders.length})</h2>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-slate-700">
                        <th className="pb-3 p-3">Order ID</th>
                        <th className="pb-3">Customer</th>
                        <th className="pb-3">Items</th>
                        <th className="pb-3">Total</th>
                        <th className="pb-3">Payment</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order._id} className="border-b dark:border-slate-700/50">
                          <td className="py-3 p-3 font-mono text-xs dark:text-gray-300">#{order._id.slice(-8)}</td>
                          <td className="py-3 dark:text-gray-300">{order.user?.name}</td>
                          <td className="py-3 dark:text-gray-300">{order.items.length}</td>
                          <td className="py-3 font-medium dark:text-white">${order.totalAmount.toFixed(2)}</td>
                          <td className="py-3 dark:text-gray-300 uppercase text-xs">{order.paymentMethod}</td>
                          <td className="py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${statusColors[order.status]}`}>{order.status}</span></td>
                          <td className="py-3">
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                              className="text-xs px-2 py-1 rounded glass dark:text-white dark:bg-slate-800 outline-none"
                            >
                              {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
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

              {/* Users */}
              {activeTab === 'users' && (
                <div className="glass-card overflow-x-auto">
                  <h2 className="text-xl font-bold dark:text-white mb-4">All Users ({users.length})</h2>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-slate-700">
                        <th className="pb-3 p-3">User</th>
                        <th className="pb-3">Email</th>
                        <th className="pb-3">Role</th>
                        <th className="pb-3">Joined</th>
                        <th className="pb-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id} className="border-b dark:border-slate-700/50">
                          <td className="py-3 p-3 flex items-center gap-2">
                            <img src={u.avatar} alt="" className="w-8 h-8 rounded-full" />
                            <span className="dark:text-white">{u.name}</span>
                          </td>
                          <td className="py-3 dark:text-gray-300">{u.email}</td>
                          <td className="py-3">
                            <select
                              value={u.role}
                              onChange={(e) => updateUserRole(u._id, e.target.value)}
                              className="text-xs px-2 py-1 rounded glass dark:text-white dark:bg-slate-800 outline-none"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="py-3 dark:text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="py-3">
                            <button onClick={() => deleteUser(u._id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition">
                              <FiTrash2 />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold dark:text-white">
                  {editItem ? 'Edit' : 'Add'} {activeTab === 'books' ? 'Book' : 'Category'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <FiX />
                </button>
              </div>

              {activeTab === 'books' ? (
                <div className="space-y-3">
                  {[
                    { name: 'title', label: 'Title', type: 'text' },
                    { name: 'author', label: 'Author', type: 'text' },
                    { name: 'description', label: 'Description', type: 'textarea' },
                    { name: 'coverImage', label: 'Cover Image URL', type: 'text' },
                    { name: 'isbn', label: 'ISBN', type: 'text' },
                    { name: 'publisher', label: 'Publisher', type: 'text' },
                  ].map((field) => (
                    <div key={field.name}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{field.label}</label>
                      {field.type === 'textarea' ? (
                        <textarea
                          value={formData[field.name] || ''}
                          onChange={(e) => setFormData((p) => ({ ...p, [field.name]: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg glass text-sm dark:text-white outline-none resize-none"
                          rows="3"
                        />
                      ) : (
                        <input
                          type="text"
                          value={formData[field.name] || ''}
                          onChange={(e) => setFormData((p) => ({ ...p, [field.name]: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg glass text-sm dark:text-white outline-none"
                        />
                      )}
                    </div>
                  ))}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                    <select
                      value={formData.category || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg glass text-sm dark:text-white dark:bg-slate-800 outline-none"
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { name: 'price', label: 'Price' },
                      { name: 'discount', label: 'Discount %' },
                      { name: 'stock', label: 'Stock' },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{field.label}</label>
                        <input
                          type="number"
                          value={formData[field.name] || 0}
                          onChange={(e) => setFormData((p) => ({ ...p, [field.name]: Number(e.target.value) }))}
                          className="w-full px-3 py-2 rounded-lg glass text-sm dark:text-white outline-none"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { name: 'language', label: 'Language' },
                      { name: 'pages', label: 'Pages' },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{field.label}</label>
                        <input
                          type={field.name === 'pages' ? 'number' : 'text'}
                          value={formData[field.name] || ''}
                          onChange={(e) => setFormData((p) => ({ ...p, [field.name]: field.name === 'pages' ? Number(e.target.value) : e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg glass text-sm dark:text-white outline-none"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-4">
                    {['isFeatured', 'isBestSeller', 'isNewArrival'].map((field) => (
                      <label key={field} className="flex items-center gap-2 text-sm dark:text-gray-300">
                        <input
                          type="checkbox"
                          checked={formData[field] || false}
                          onChange={(e) => setFormData((p) => ({ ...p, [field]: e.target.checked }))}
                          className="accent-primary-600"
                        />
                        {field.replace('is', '')}
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg glass text-sm dark:text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg glass text-sm dark:text-white outline-none resize-none"
                      rows="3"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 glass-card text-sm dark:text-white">Cancel</button>
                <button
                  onClick={activeTab === 'books' ? saveBook : saveCategory}
                  className="flex-1 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition"
                >
                  {editItem ? 'Update' : 'Create'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
