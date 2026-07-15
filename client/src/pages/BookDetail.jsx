import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiStar, FiTruck, FiShield, FiRotateCcw, FiMinus, FiPlus } from 'react-icons/fi';
import BookCard from '../components/BookCard';
import Loading from '../components/Loading';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      try {
        const { data: bookData } = await api.get(`/books/${id}`);
        setBook(bookData);

        const [reviewsRes, relatedRes] = await Promise.all([
          api.get(`/reviews/book/${id}`),
          api.get(`/books?category=${bookData.category._id}&limit=4`),
        ]);
        setReviews(reviewsRes.data);
        setRelatedBooks(relatedRes.data.books.filter((b) => b._id !== id));
      } catch (err) {
        toast.error('Failed to load book details');
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to review');
    if (!newReview.comment.trim()) return toast.error('Please write a comment');
    setReviewSubmitting(true);
    try {
      const { data } = await api.post('/reviews', { book: id, ...newReview });
      setReviews((prev) => [data, ...prev]);
      setNewReview({ rating: 5, comment: '' });
      toast.success('Review submitted!');
      // Refresh book data to update rating
      const { data: updatedBook } = await api.get(`/books/${id}`);
      setBook(updatedBook);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) return <Loading />;
  if (!book) return <div className="text-center py-20 text-gray-500">Book not found</div>;

  const inWishlist = isInWishlist(book._id);
  const finalPrice = book.discount > 0 ? book.price * (1 - book.discount / 100) : book.price;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-8">
        <Link to="/" className="hover:text-primary-600">Home</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-primary-600">Catalog</Link>
        <span>/</span>
        <Link to={`/catalog?category=${book.category?._id}`} className="hover:text-primary-600">{book.category?.name}</Link>
        <span>/</span>
        <span className="text-gray-800 dark:text-white truncate">{book.title}</span>
      </nav>

      {/* Book Detail */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">
        {/* Image */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="glass-card overflow-hidden sticky top-24">
            <div className="relative h-[500px] bg-gradient-to-b from-primary-50 to-cream-50 dark:from-slate-800 dark:to-slate-700">
              <img src={book.coverImage} alt={book.title} className="w-full h-full object-contain p-8" />
              {book.discount > 0 && (
                <span className="absolute top-4 left-4 px-3 py-1 bg-red-500 text-white text-sm font-bold rounded-full">
                  -{book.discount}% OFF
                </span>
              )}
            </div>
          </div>
        </motion.div>

        {/* Info */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">{book.title}</h1>
            <p className="text-lg text-gray-500 dark:text-gray-400 mt-2">by {book.author}</p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <FiStar key={i} className={`w-5 h-5 ${i < Math.round(book.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
              ))}
            </div>
            <span className="text-gray-500 dark:text-gray-400">
              {book.rating} ({book.numReviews} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-primary-700 dark:text-primary-400">${finalPrice.toFixed(2)}</span>
            {book.discount > 0 && (
              <span className="text-xl text-gray-400 line-through">${book.price.toFixed(2)}</span>
            )}
          </div>

          {/* Description */}
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{book.description}</p>

          {/* Book Meta */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              { label: 'Publisher', value: book.publisher },
              { label: 'Language', value: book.language },
              { label: 'Pages', value: book.pages },
              { label: 'ISBN', value: book.isbn },
            ].map((item) => (
              <div key={item.label} className="glass-card p-3">
                <p className="text-gray-500 dark:text-gray-400 text-xs">{item.label}</p>
                <p className="font-medium text-gray-800 dark:text-white">{item.value || 'N/A'}</p>
              </div>
            ))}
          </div>

          {/* Stock */}
          <p className={`text-sm font-medium ${book.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
            {book.stock > 0 ? `In Stock (${book.stock} available)` : 'Out of Stock'}
          </p>

          {/* Quantity & Actions */}
          <div className="flex items-center gap-4">
            <div className="flex items-center glass-card overflow-hidden">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="p-3 hover:bg-gray-100 dark:hover:bg-slate-700 transition">
                <FiMinus className="text-gray-600 dark:text-gray-300" />
              </button>
              <span className="px-4 font-medium dark:text-white">{quantity}</span>
              <button onClick={() => setQuantity((q) => Math.min(book.stock, q + 1))} className="p-3 hover:bg-gray-100 dark:hover:bg-slate-700 transition">
                <FiPlus className="text-gray-600 dark:text-gray-300" />
              </button>
            </div>

            <button
              onClick={() => addToCart(book, quantity)}
              disabled={book.stock === 0}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition disabled:opacity-50"
            >
              <FiShoppingCart /> Add to Cart
            </button>

            <button
              onClick={() => (inWishlist ? removeFromWishlist(book._id) : addToWishlist(book))}
              className={`p-3 rounded-xl transition ${
                inWishlist ? 'bg-red-100 text-red-500 dark:bg-red-900/30' : 'glass-card text-gray-500 hover:text-red-500'
              }`}
            >
              <FiHeart className={inWishlist ? 'fill-current' : ''} />
            </button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: FiTruck, text: 'Free Shipping' },
              { icon: FiShield, text: 'Secure Payment' },
              { icon: FiRotateCcw, text: 'Easy Returns' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="glass-card p-3 text-center">
                <Icon className="mx-auto mb-1 text-primary-500" />
                <p className="text-xs text-gray-600 dark:text-gray-400">{text}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Reviews Section */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Customer Reviews</h2>

        {/* Write Review */}
        {user && (
          <form onSubmit={handleReviewSubmit} className="glass-card p-6 mb-6">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Write a Review</h3>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm text-gray-500 dark:text-gray-400">Rating:</span>
              {[1, 2, 3, 4, 5].map((r) => (
                <button key={r} type="button" onClick={() => setNewReview((p) => ({ ...p, rating: r }))}>
                  <FiStar className={`w-5 h-5 ${r <= newReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
            <textarea
              value={newReview.comment}
              onChange={(e) => setNewReview((p) => ({ ...p, comment: e.target.value }))}
              className="w-full p-3 rounded-xl glass text-sm outline-none focus:ring-2 focus:ring-primary-400 dark:text-white resize-none"
              rows="3"
              placeholder="Share your thoughts about this book..."
            />
            <button
              type="submit"
              disabled={reviewSubmitting}
              className="mt-3 px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition disabled:opacity-50"
            >
              {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="glass-card p-5">
                <div className="flex items-center gap-3 mb-2">
                  <img src={review.user?.avatar || 'https://ui-avatars.com/api/?name=U&size=32'} alt="" className="w-10 h-10 rounded-full" />
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white text-sm">{review.user?.name}</p>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <FiStar key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Books */}
      {relatedBooks.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {relatedBooks.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
