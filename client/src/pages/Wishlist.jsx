import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export default function Wishlist() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (wishlist.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <FiHeart className="mx-auto text-6xl text-gray-300 dark:text-gray-600 mb-6" />
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Your Wishlist is Empty</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">Save books you love to your wishlist.</p>
        <Link to="/catalog" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition">
          <FiHeart /> Discover Books
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">My Wishlist ({wishlist.length})</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {wishlist.map((book, i) => {
          const price = book.discount > 0 ? book.price * (1 - book.discount / 100) : book.price;
          return (
            <motion.div
              key={book._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card overflow-hidden"
            >
              <Link to={`/books/${book._id}`}>
                <div className="h-56 overflow-hidden bg-gradient-to-b from-primary-50 to-cream-50 dark:from-slate-800 dark:to-slate-700">
                  <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </div>
              </Link>
              <div className="p-4">
                <Link to={`/books/${book._id}`} className="font-semibold text-gray-800 dark:text-white truncate block hover:text-primary-600 transition">
                  {book.title}
                </Link>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{book.author}</p>
                <p className="text-lg font-bold text-primary-700 dark:text-primary-400 mt-2">${price.toFixed(2)}</p>

                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => { addToCart(book); removeFromWishlist(book._id); }}
                    className="flex-1 flex items-center justify-center gap-1 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition"
                  >
                    <FiShoppingCart className="w-4 h-4" /> Move to Cart
                  </button>
                  <button
                    onClick={() => removeFromWishlist(book._id)}
                    className="p-2 text-red-400 hover:text-red-600 glass-card transition"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
