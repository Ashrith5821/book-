const Review = require('../models/Review');

/**
 * Review Controller
 * Handles book reviews and ratings
 */

// @desc    Get reviews for a book
// @route   GET /api/reviews/book/:bookId
// @access  Public
const getReviewsByBook = async (req, res, next) => {
  try {
    const reviews = await Review.find({ book: req.params.bookId })
      .populate('user', 'name avatar')
      .sort('-createdAt');
    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { book, rating, comment } = req.body;

    const exists = await Review.findOne({ user: req.user._id, book });
    if (exists) {
      res.status(400);
      throw new Error('You have already reviewed this book');
    }

    const review = await Review.create({
      user: req.user._id,
      book,
      rating,
      comment,
    });

    // Update book's average rating
    await Review.updateBookRating(book);

    const populated = await Review.findById(review._id).populate('user', 'name avatar');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private/Admin
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    const bookId = review.book;
    await Review.findByIdAndDelete(req.params.id);
    await Review.updateBookRating(bookId);

    res.json({ message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getReviewsByBook, createReview, deleteReview };
