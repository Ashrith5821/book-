import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowLeft } from 'react-icons/fi';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <FiShoppingBag className="mx-auto text-6xl text-gray-300 dark:text-gray-600 mb-6" />
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Your Cart is Empty</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/catalog" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition">
          <FiShoppingBag /> Browse Books
        </Link>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const shipping = subtotal > 50 ? 0 : 5.99;
  const total = subtotal + shipping;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item, i) => {
            const price = item.discount > 0 ? item.price * (1 - item.discount / 100) : item.price;
            return (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-4 flex items-center gap-4"
              >
                <Link to={`/books/${item._id}`} className="flex-shrink-0">
                  <img src={item.coverImage} alt={item.title} className="w-20 h-28 object-cover rounded-lg" />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link to={`/books/${item._id}`} className="font-semibold text-gray-800 dark:text-white hover:text-primary-600 transition truncate block">
                    {item.title}
                  </Link>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.author}</p>
                  <p className="text-primary-700 dark:text-primary-400 font-bold mt-1">${price.toFixed(2)}</p>
                </div>

                {/* Quantity */}
                <div className="flex items-center glass-card overflow-hidden">
                  <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 transition">
                    <FiMinus className="text-sm text-gray-600 dark:text-gray-300" />
                  </button>
                  <span className="px-3 text-sm font-medium dark:text-white">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 transition">
                    <FiPlus className="text-sm text-gray-600 dark:text-gray-300" />
                  </button>
                </div>

                {/* Item Total */}
                <p className="font-bold text-gray-800 dark:text-white w-20 text-right">
                  ${(price * item.quantity).toFixed(2)}
                </p>

                <button onClick={() => removeFromCart(item._id)} className="p-2 text-red-400 hover:text-red-600 transition">
                  <FiTrash2 />
                </button>
              </motion.div>
            );
          })}

          <Link to="/catalog" className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 text-sm font-medium hover:underline mt-4">
            <FiArrowLeft /> Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="glass-card p-6 h-fit sticky top-24">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Order Summary</h3>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Subtotal ({cartItems.length} items)</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Shipping</span>
              <span>{shipping === 0 ? <span className="text-green-500">FREE</span> : `$${shipping.toFixed(2)}`}</span>
            </div>
            {shipping === 0 && (
              <p className="text-xs text-green-500">Free shipping on orders over $50!</p>
            )}
            <hr className="dark:border-slate-600" />
            <div className="flex justify-between text-lg font-bold text-gray-800 dark:text-white">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="block w-full mt-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold rounded-xl text-center hover:from-primary-700 hover:to-primary-800 transition shadow-lg"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
