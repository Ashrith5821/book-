const mongoose = require('mongoose');

/**
 * Review Model
 * Customer reviews and ratings for books
 */
const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Please provide a review comment'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// One review per user per book
reviewSchema.index({ user: 1, book: 1 }, { unique: true });

// Update book rating when a review is added/changed
reviewSchema.statics.updateBookRating = async function (bookId) {
  const stats = await this.aggregate([
    { $match: { book: bookId } },
    { $group: { _id: '$book', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const Book = mongoose.model('Book');
  if (stats.length > 0) {
    await Book.findByIdAndUpdate(bookId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].count,
    });
  } else {
    await Book.findByIdAndUpdate(bookId, { rating: 0, numReviews: 0 });
  }
};

module.exports = mongoose.model('Review', reviewSchema);
