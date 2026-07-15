import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiLock, FiPackage, FiEdit2, FiEye } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import Loading from '../components/Loading';

const tabs = [
  { id: 'orders', label: 'My Orders', icon: FiPackage },
  { id: 'profile', label: 'Profile', icon: FiUser },
  { id: 'password', label: 'Change Password', icon: FiLock },
];

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  shipped: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function Dashboard() {
  const { user, updateProfile, changePassword } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({ name: '', email: '', phone: '' });
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({ name: user.name || '', email: user.email || '', phone: user.phone || '' });
    }
  }, [user]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders/myorders');
        setOrders(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      await updateProfile(profileData);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (passwordData.newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    setSaving(true);
    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      toast.success('Password changed!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">My Dashboard</h1>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="md:w-56 flex-shrink-0">
          <div className="glass-card p-4 flex md:flex-col gap-2 overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                  activeTab === id
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`}
              >
                <Icon /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {loading ? (
                <Loading />
              ) : orders.length === 0 ? (
                <div className="glass-card p-10 text-center">
                  <FiPackage className="mx-auto text-4xl text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">No orders yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order._id} className="glass-card p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Order #{order._id.slice(-8).toUpperCase()}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(order.orderDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status]}`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                          <span className="font-bold text-primary-700 dark:text-primary-400">${order.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex items-center gap-2 glass-card p-2 text-xs">
                            <img src={item.coverImage} alt="" className="w-8 h-10 rounded object-cover" />
                            <span className="dark:text-gray-300">{item.title} x{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="glass-card p-6">
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src={user?.avatar || 'https://ui-avatars.com/api/?name=User&background=1e40af&color=fff&size=80'}
                    alt={user?.name}
                    className="w-16 h-16 rounded-full"
                  />
                  <div>
                    <h3 className="font-bold text-gray-800 dark:text-white">{user?.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { name: 'name', label: 'Full Name' },
                    { name: 'email', label: 'Email' },
                    { name: 'phone', label: 'Phone' },
                  ].map((field) => (
                    <div key={field.name} className={field.name === 'email' ? '' : ''}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{field.label}</label>
                      <input
                        type={field.name === 'email' ? 'email' : 'text'}
                        value={profileData[field.name]}
                        onChange={(e) => setProfileData((p) => ({ ...p, [field.name]: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl glass border border-transparent outline-none focus:ring-2 focus:ring-primary-400 dark:text-white text-sm"
                      />
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleProfileSave}
                  disabled={saving}
                  className="mt-6 flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition disabled:opacity-50"
                >
                  <FiEdit2 /> {saving ? 'Saving...' : 'Update Profile'}
                </button>
              </div>
            </motion.div>
          )}

          {/* Password Tab */}
          {activeTab === 'password' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="glass-card p-6 max-w-md">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Change Password</h3>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  {[
                    { name: 'currentPassword', label: 'Current Password' },
                    { name: 'newPassword', label: 'New Password' },
                    { name: 'confirmPassword', label: 'Confirm New Password' },
                  ].map((field) => (
                    <div key={field.name}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{field.label}</label>
                      <input
                        type="password"
                        value={passwordData[field.name]}
                        onChange={(e) => setPasswordData((p) => ({ ...p, [field.name]: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl glass border border-transparent outline-none focus:ring-2 focus:ring-primary-400 dark:text-white text-sm"
                      />
                    </div>
                  ))}
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition disabled:opacity-50"
                  >
                    <FiLock /> {saving ? 'Changing...' : 'Change Password'}
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
