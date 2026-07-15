const express = require('express');
const router = express.Router();
const { getReviewsByBook, createReview, deleteReview } = require('../controllers/reviewController');
const { protect, admin } = require('../middleware/auth');

router.get('/book/:bookId', getReviewsByBook);
router.post('/', protect, createReview);
router.delete('/:id', protect, admin, deleteReview);

module.exports = router;
