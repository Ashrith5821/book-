import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiFilter, FiX } from 'react-icons/fi';
import BookCard from '../components/BookCard';
import Loading from '../components/Loading';
import api from '../services/api';

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || '-createdAt');
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page')) || 1);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', currentPage);
        params.set('limit', 12);
        params.set('sortBy', sortBy);
        if (selectedCategory) params.set('category', selectedCategory);
        if (searchParams.get('search')) params.set('search', searchParams.get('search'));
        if (searchParams.get('bestSeller')) params.set('bestSeller', 'true');
        if (searchParams.get('newArrival')) params.set('newArrival', 'true');
        params.set('minPrice', priceRange[0]);
        params.set('maxPrice', priceRange[1]);

        const { data } = await api.get(`/books?${params.toString()}`);
        setBooks(data.books);
        setTotalPages(data.totalPages);
      } catch (err) {
        console.error('Failed to load books:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, [selectedCategory, sortBy, currentPage, priceRange, searchParams]);

  const clearFilters = () => {
    setSelectedCategory('');
    setSortBy('-createdAt');
    setPriceRange([0, 100]);
    setCurrentPage(1);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Book Catalog</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {searchParams.get('search')
              ? `Results for "${searchParams.get('search')}"`
              : 'Browse our complete collection'}
          </p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="md:hidden flex items-center gap-2 px-4 py-2 glass-card text-sm"
        >
          <FiFilter /> Filters
        </button>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className={`${showFilters ? 'fixed inset-0 z-50 bg-black/50' : 'hidden'} md:relative md:block md:w-64 flex-shrink-0`}>
          <div className={`${showFilters ? 'absolute right-0 top-0 h-full w-80 p-6 overflow-y-auto' : ''} glass-card p-6`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-gray-800 dark:text-white">Filters</h3>
              <button onClick={() => setShowFilters(false)} className="md:hidden text-gray-400">
                <FiX />
              </button>
            </div>

            {/* Categories */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Category</h4>
              <div className="space-y-2">
                <button
                  onClick={() => { setSelectedCategory(''); setCurrentPage(1); }}
                  className={`block text-sm w-full text-left px-3 py-1.5 rounded-lg transition ${
                    !selectedCategory ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => { setSelectedCategory(cat._id); setCurrentPage(1); }}
                    className={`block text-sm w-full text-left px-3 py-1.5 rounded-lg transition ${
                      selectedCategory === cat._id ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Price Range</h4>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={priceRange[0]}
                  onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                  className="w-20 px-2 py-1.5 rounded-lg glass text-sm dark:text-white outline-none"
                  min="0"
                />
                <span className="text-gray-400">-</span>
                <input
                  type="number"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                  className="w-20 px-2 py-1.5 rounded-lg glass text-sm dark:text-white outline-none"
                  min="0"
                />
              </div>
            </div>

            {/* Sort */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Sort By</h4>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 rounded-lg glass text-sm dark:text-white dark:bg-slate-800 outline-none"
              >
                <option value="-createdAt">Newest First</option>
                <option value="createdAt">Oldest First</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="-rating">Highest Rated</option>
                <option value="-numReviews">Most Popular</option>
              </select>
            </div>

            <button
              onClick={clearFilters}
              className="w-full py-2 text-sm text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 transition"
            >
              Clear All Filters
            </button>
          </div>
        </aside>

        {/* Books Grid */}
        <div className="flex-1">
          {loading ? (
            <Loading />
          ) : books.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 dark:text-gray-400 text-lg">No books found</p>
              <button onClick={clearFilters} className="mt-4 text-primary-600 dark:text-primary-400 hover:underline">
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
              >
                {books.map((book) => (
                  <BookCard key={book._id} book={book} />
                ))}
              </motion.div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-10">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 glass-card text-sm disabled:opacity-50 dark:text-white"
                  >
                    Previous
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition ${
                        currentPage === i + 1
                          ? 'bg-primary-600 text-white'
                          : 'glass-card text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 glass-card text-sm disabled:opacity-50 dark:text-white"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
