import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function BookCard({ book }) {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const inWishlist = isInWishlist(book._id);
  const finalPrice = book.discount > 0 ? book.price * (1 - book.discount / 100) : book.price;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      className="glass-card overflow-hidden group"
    >
      <Link to={`/books/${book._id}`} className="block">
        <div className="relative overflow-hidden h-64 bg-gradient-to-b from-primary-50 to-cream-50 dark:from-slate-800 dark:to-slate-700">
          <img
            src={book.coverImage}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {book.discount > 0 && (
            <span className="absolute top-3 left-3 px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
              -{book.discount}%
            </span>
          )}
          {book.isNewArrival && (
            <span className="absolute top-3 right-3 px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full">
              NEW
            </span>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/books/${book._id}`}>
          <h3 className="font-semibold text-gray-800 dark:text-white truncate hover:text-primary-600 dark:hover:text-primary-400 transition">
            {book.title}
          </h3>
        </Link>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{book.author}</p>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-2">
          {[...Array(5)].map((_, i) => (
            <FiStar
              key={i}
              className={`w-3.5 h-3.5 ${
                i < Math.round(book.rating)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300 dark:text-gray-600'
              }`}
            />
          ))}
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">({book.numReviews || 0})</span>
        </div>

        {/* Price and Actions */}
        <div className="flex items-center justify-between mt-3">
          <div>
            <span className="text-lg font-bold text-primary-700 dark:text-primary-400">
              ${finalPrice.toFixed(2)}
            </span>
            {book.discount > 0 && (
              <span className="text-sm text-gray-400 line-through ml-2">${book.price.toFixed(2)}</span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.preventDefault();
                inWishlist ? removeFromWishlist(book._id) : addToWishlist(book);
              }}
              className={`p-2 rounded-full transition ${
                inWishlist
                  ? 'bg-red-100 text-red-500 dark:bg-red-900/30'
                  : 'hover:bg-gray-100 text-gray-400 dark:hover:bg-slate-700'
              }`}
            >
              <FiHeart className={inWishlist ? 'fill-current' : ''} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                addToCart(book);
              }}
              className="p-2 rounded-full bg-primary-600 text-white hover:bg-primary-700 transition"
            >
              <FiShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
