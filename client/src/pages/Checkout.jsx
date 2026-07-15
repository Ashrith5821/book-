import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTruck, FiCreditCard, FiCheck, FiTag } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const steps = ['Shipping', 'Payment', 'Confirm'];

export default function Checkout() {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: user?.address?.country || 'United States',
    phone: user?.phone || '',
  });

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(null);
  const [couponError, setCouponError] = useState('');

  const subtotal = getCartTotal();
  const shippingCost = subtotal > 50 ? 0 : 5.99;
  const discountAmount = couponDiscount ? subtotal * (couponDiscount.discountPercent / 100) : 0;
  const total = subtotal + shippingCost - discountAmount;

  if (cartItems.length === 0 && !orderId) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">No items to checkout</h2>
        <Link to="/catalog" className="text-primary-600 dark:text-primary-400 hover:underline">Browse Books</Link>
      </div>
    );
  }

  const handleShippingChange = (e) => {
    setShipping((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validateShipping = () => {
    const required = ['fullName', 'street', 'city', 'state', 'zipCode', 'country', 'phone'];
    const missing = required.filter((f) => !shipping[f].trim());
    if (missing.length > 0) {
      toast.error('Please fill in all shipping fields');
      return false;
    }
    return true;
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const { data } = await api.post('/orders/validate-coupon', { code: couponCode });
      setCouponDiscount(data);
      setCouponError('');
      toast.success(`Coupon applied: ${data.discountPercent}% off!`);
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Invalid coupon');
      setCouponDiscount(null);
    }
  };

  const placeOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        items: cartItems.map((item) => ({ book: item._id, quantity: item.quantity })),
        shippingAddress: shipping,
        paymentMethod,
        couponCode: couponDiscount?.code || undefined,
      });
      setOrderId(data._id);
      clearCart();
      toast.success('Order placed successfully!');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Checkout</h1>

      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-10">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition ${
              i <= step ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-500'
            }`}>
              {i < step ? <FiCheck /> : i + 1}
            </div>
            <span className={`ml-2 text-sm font-medium ${i <= step ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'}`}>
              {s}
            </span>
            {i < steps.length - 1 && (
              <div className={`w-16 sm:w-24 h-0.5 mx-3 ${i < step ? 'bg-primary-600' : 'bg-gray-200 dark:bg-slate-700'}`} />
            )}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1: Shipping */}
        {step === 0 && (
          <motion.div key="shipping" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card p-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                <FiTruck /> Shipping Address
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'fullName', label: 'Full Name', span: 2 },
                  { name: 'street', label: 'Street Address', span: 2 },
                  { name: 'city', label: 'City', span: 1 },
                  { name: 'state', label: 'State', span: 1 },
                  { name: 'zipCode', label: 'Zip Code', span: 1 },
                  { name: 'country', label: 'Country', span: 1 },
                  { name: 'phone', label: 'Phone Number', span: 2 },
                ].map((field) => (
                  <div key={field.name} className={field.span === 2 ? 'md:col-span-2' : ''}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{field.label}</label>
                    <input
                      type="text"
                      name={field.name}
                      value={shipping[field.name]}
                      onChange={handleShippingChange}
                      className="w-full px-4 py-2.5 rounded-xl glass border border-transparent outline-none focus:ring-2 focus:ring-primary-400 dark:text-white text-sm"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={() => validateShipping() && setStep(1)}
                className="w-full mt-6 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition"
              >
                Continue to Payment
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Payment */}
        {step === 1 && (
          <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                  <FiCreditCard /> Payment Method
                </h2>

                <div className="space-y-3">
                  {[
                    { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive your order' },
                    { value: 'online', label: 'Online Payment', desc: 'Pay securely with your card (demo)' },
                  ].map((method) => (
                    <label
                      key={method.value}
                      className={`flex items-start gap-3 p-4 rounded-xl cursor-pointer border-2 transition ${
                        paymentMethod === method.value
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-transparent glass-card'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={paymentMethod === method.value}
                        onChange={() => setPaymentMethod(method.value)}
                        className="mt-1 accent-primary-600"
                      />
                      <div>
                        <p className="font-medium text-gray-800 dark:text-white">{method.label}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{method.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {/* Coupon */}
                <div className="mt-6">
                  <h3 className="font-medium text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                    <FiTag /> Coupon Code
                  </h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Enter code"
                      className="flex-1 px-4 py-2.5 rounded-xl glass text-sm dark:text-white outline-none focus:ring-2 focus:ring-primary-400"
                    />
                    <button
                      onClick={applyCoupon}
                      className="px-4 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-red-500 text-xs mt-1">{couponError}</p>}
                  {couponDiscount && (
                    <p className="text-green-500 text-sm mt-1">{couponDiscount.discountPercent}% discount applied!</p>
                  )}
                </div>
              </div>

              {/* Order Summary */}
              <div className="glass-card p-6 h-fit">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Order Summary</h3>
                <div className="space-y-2 text-sm mb-4">
                  {cartItems.map((item) => {
                    const price = item.discount > 0 ? item.price * (1 - item.discount / 100) : item.price;
                    return (
                      <div key={item._id} className="flex justify-between text-gray-600 dark:text-gray-400">
                        <span className="truncate mr-2">{item.title} x{item.quantity}</span>
                        <span>${(price * item.quantity).toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
                <hr className="dark:border-slate-600 mb-3" />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Shipping</span><span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
                  </div>
                  {couponDiscount && (
                    <div className="flex justify-between text-green-500">
                      <span>Discount ({couponDiscount.discountPercent}%)</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <hr className="dark:border-slate-600" />
                  <div className="flex justify-between text-lg font-bold text-gray-800 dark:text-white">
                    <span>Total</span><span>${total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep(0)} className="flex-1 py-2.5 glass-card text-sm dark:text-white">
                    Back
                  </button>
                  <button
                    onClick={placeOrder}
                    disabled={loading}
                    className="flex-1 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition disabled:opacity-50"
                  >
                    {loading ? 'Processing...' : 'Place Order'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 3: Confirmation */}
        {step === 2 && (
          <motion.div key="confirm" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="glass-card p-10 text-center">
              <div className="w-20 h-20 mx-auto bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6">
                <FiCheck className="text-4xl text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Order Confirmed!</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-2">Thank you for your purchase</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                Order ID: <span className="font-mono text-primary-600 dark:text-primary-400">{orderId}</span>
              </p>
              <div className="flex justify-center gap-4">
                <Link to="/dashboard" className="px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition">
                  View Orders
                </Link>
                <Link to="/catalog" className="px-6 py-3 glass-card text-gray-700 dark:text-gray-200 font-medium">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
