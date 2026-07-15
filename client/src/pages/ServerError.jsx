import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome, FiRefreshCw } from 'react-icons/fi';

export default function ServerError() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-9xl font-bold text-red-300 dark:text-red-800">500</h1>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mt-4 mb-2">Server Error</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
          Something went wrong on our end. Please try again later.
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-3 glass-card text-gray-700 dark:text-gray-200 font-medium"
          >
            <FiRefreshCw /> Try Again
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition"
          >
            <FiHome /> Go Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
