import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiArrowRight, FiStar, FiBook, FiCode, FiCpu, FiClock, FiTrendingUp, FiHeart, FiBookOpen } from 'react-icons/fi';
import BookCard from '../components/BookCard';
import Loading from '../components/Loading';
import api from '../services/api';

const categoryIcons = {
  FiBook: FiBook, FiCode: FiCode, FiCpu: FiCpu, FiClock: FiClock,
  FiTrendingUp: FiTrendingUp, FiHeart: FiHeart, FiBookOpen: FiBookOpen,
};

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, bestRes, newRes, catRes] = await Promise.all([
          api.get('/books?featured=true&limit=6'),
          api.get('/books?bestSeller=true&limit=6'),
          api.get('/books?newArrival=true&limit=6'),
          api.get('/categories'),
        ]);
        setFeatured(featuredRes.data.books);
        setBestSellers(bestRes.data.books);
        setNewArrivals(newRes.data.books);
        setCategories(catRes.data);
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-800 via-primary-600 to-primary-400 opacity-90" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-cream-200 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary-200 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div initial="hidden" animate="visible" variants={fadeIn} transition={{ duration: 0.6 }}>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Discover Your Next
              <span className="block text-cream-200 mt-2">Great Read</span>
            </h1>
            <p className="text-lg text-primary-100 max-w-2xl mx-auto mb-10">
              Explore thousands of books across every genre. From timeless classics to the latest releases, find your perfect book today.
            </p>

            <form onSubmit={handleHeroSearch} className="max-w-xl mx-auto">
              <div className="relative">
                <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, author, or ISBN..."
                  className="w-full pl-14 pr-32 py-4 rounded-full text-gray-800 shadow-2xl outline-none focus:ring-4 focus:ring-primary-300 text-lg"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-full hover:bg-primary-700 transition"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Stats */}
            <div className="flex justify-center gap-8 mt-12 text-white">
              {[
                { label: 'Books', value: '10K+' },
                { label: 'Authors', value: '5K+' },
                { label: 'Readers', value: '50K+' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl md:text-3xl font-bold">{stat.value}</p>
                  <p className="text-sm text-primary-200">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} transition={{ duration: 0.5 }}>
          <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-2">Browse Categories</h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-10">Find books in your favorite genre</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.slice(0, 10).map((cat, i) => {
            const IconComp = categoryIcons[cat.icon] || FiBook;
            return (
              <motion.div
                key={cat._id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Link
                  to={`/catalog?category=${cat._id}`}
                  className="glass-card p-6 text-center group cursor-pointer"
                >
                  <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/40 dark:to-primary-800/40 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <IconComp className="text-xl text-primary-600 dark:text-primary-400" />
                  </div>
                  <h3 className="font-medium text-gray-700 dark:text-gray-200 text-sm">{cat.name}</h3>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Featured Books */}
      <BookSection title="Featured Books" subtitle="Hand-picked selections for you" books={featured} />

      {/* Best Sellers */}
      <BookSection title="Best Sellers" subtitle="Most popular books loved by readers" books={bestSellers} />

      {/* New Arrivals */}
      <BookSection title="New Arrivals" subtitle="Fresh additions to our collection" books={newArrivals} />

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
          <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-2">What Our Readers Say</h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-10">Join thousands of happy customers</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Sarah Johnson', text: 'Amazing selection and fast delivery! BookStore has become my go-to for all my reading needs.', rating: 5 },
            { name: 'Michael Chen', text: 'The glassmorphism UI is stunning. Love how easy it is to discover new books and manage my wishlist.', rating: 5 },
            { name: 'Emily Davis', text: 'Best online bookstore experience. The recommendations are always spot on and the prices are great.', rating: 4 },
          ].map((review, i) => (
            <motion.div
              key={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6"
            >
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, j) => (
                  <FiStar key={j} className={`w-4 h-4 ${j < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                ))}
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 italic">"{review.text}"</p>
              <p className="font-semibold text-gray-800 dark:text-white text-sm">{review.name}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="glass-card p-10 md:p-16 text-center bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-800 dark:to-primary-900 border-none">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Start Your Reading Journey</h2>
          <p className="text-primary-100 mb-8 max-w-xl mx-auto">
            Sign up today and get 10% off your first order. Use code: WELCOME10
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-8 py-3 bg-white text-primary-700 font-semibold rounded-full hover:bg-cream-50 transition shadow-lg"
          >
            Get Started <FiArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}

/* Reusable section component */
function BookSection({ title, subtitle, books }) {
  if (!books || books.length === 0) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">{title}</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{subtitle}</p>
        </div>
        <Link
          to="/catalog"
          className="hidden sm:flex items-center gap-1 text-primary-600 dark:text-primary-400 text-sm font-medium hover:underline"
        >
          View All <FiArrowRight />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-5">
        {books.map((book, i) => (
          <motion.div
            key={book._id}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            transition={{ delay: i * 0.05 }}
          >
            <BookCard book={book} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
