const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  searchSuggestions,
} = require('../controllers/bookController');
const { protect, admin } = require('../middleware/auth');

// Public routes
router.get('/search/suggestions', searchSuggestions);
router.get('/', getBooks);
router.get('/:id', getBookById);

// Admin routes
router.post('/', protect, admin, createBook);
router.put('/:id', protect, admin, updateBook);
router.delete('/:id', protect, admin, deleteBook);

module.exports = router;
