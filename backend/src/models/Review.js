import mongoose from 'mongoose';
import { Book } from './Book.js';

const reviewSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({ book: 1, user: 1 }, { unique: true });

reviewSchema.statics.recalculateBookRating = async function recalculateBookRating(bookId) {
  const stats = await this.aggregate([
    { $match: { book: new mongoose.Types.ObjectId(bookId) } },
    {
      $group: {
        _id: '$book',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Book.findByIdAndUpdate(bookId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].numReviews,
    });
  } else {
    await Book.findByIdAndUpdate(bookId, {
      rating: 0,
      numReviews: 0,
    });
  }
};

reviewSchema.post('save', function onSave() {
  this.constructor.recalculateBookRating(this.book);
});

reviewSchema.post('findOneAndDelete', function onDelete(doc) {
  if (doc) {
    doc.constructor.recalculateBookRating(doc.book);
  }
});

export const Review = mongoose.model('Review', reviewSchema);
