import express from 'express';
import { Book, BOOK_GENRES } from '../models/Book.js';
import { Review } from '../models/Review.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validate, validateObjectId } from '../middleware/validate.js';
import { bookCreateSchema, bookUpdateSchema, reviewCreateSchema } from '../validators/schemas.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1, title: 1 },
  price_desc: { price: -1, title: 1 },
  rating: { rating: -1, numReviews: -1 },
  title: { title: 1 },
  year_desc: { publishYear: -1, title: 1 },
  year_asc: { publishYear: 1, title: 1 },
};

// GET /api/books/genres - list available genres and counts
router.get(
  '/genres',
  asyncHandler(async (_req, res) => {
    const counts = await Book.aggregate([
      { $group: { _id: '$genre', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    const genres = BOOK_GENRES.map((name) => ({
      name,
      count: countMap.get(name) || 0,
    }));

    res.json({ success: true, data: genres });
  })
);

// GET /api/books - search, filter, sort, paginate
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const {
      q,
      genre,
      featured,
      inStock,
      minPrice,
      maxPrice,
      year,
      sort = 'newest',
      page = '1',
      limit = '12',
    } = req.query;

    const filter = {};

    if (q && String(q).trim()) {
      const term = String(q).trim();
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { author: regex }, { genre: regex }, { isbn: regex }];
    }

    if (genre && genre !== 'all') {
      filter.genre = String(genre);
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    if (year !== undefined && year !== '') {
      filter.publishYear = Number(year);
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;
    const sortSpec = SORT_MAP[sort] || SORT_MAP.newest;

    const [books, total] = await Promise.all([
      Book.find(filter).sort(sortSpec).skip(skip).limit(limitNum).lean(),
      Book.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: books.length,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      data: books,
    });
  })
);

// GET /api/books/:id - get single book with reviews
router.get(
  '/:id',
  validateObjectId('id'),
  asyncHandler(async (req, res) => {
    const book = await Book.findById(req.params.id).lean();
    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    const reviews = await Review.find({ book: book._id }).sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      data: book,
      reviews,
    });
  })
);

// POST /api/books - create a book (admin only)
router.post(
  '/',
  protect,
  restrictTo('admin'),
  validate(bookCreateSchema),
  asyncHandler(async (req, res) => {
    const book = await Book.create({
      ...req.body,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Book created successfully.',
      data: book,
    });
  })
);

// PUT /api/books/:id - update a book (admin only)
router.put(
  '/:id',
  protect,
  restrictTo('admin'),
  validateObjectId('id'),
  validate(bookUpdateSchema),
  asyncHandler(async (req, res) => {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    res.json({
      success: true,
      message: 'Book updated successfully.',
      data: book,
    });
  })
);

// DELETE /api/books/:id - delete a book and its reviews (admin only)
router.delete(
  '/:id',
  protect,
  restrictTo('admin'),
  validateObjectId('id'),
  asyncHandler(async (req, res) => {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    await Review.deleteMany({ book: book._id });

    res.json({
      success: true,
      message: 'Book deleted successfully.',
    });
  })
);

// POST /api/books/:id/reviews - add or update user's review
router.post(
  '/:id/reviews',
  protect,
  validateObjectId('id'),
  validate(reviewCreateSchema),
  asyncHandler(async (req, res) => {
    const book = await Book.findById(req.params.id);
    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    const { rating, title, comment } = req.body;

    let review = await Review.findOne({ book: book._id, user: req.user._id });
    if (review) {
      review.rating = rating;
      review.title = title;
      review.comment = comment;
      review.userName = req.user.name;
      await review.save();
    } else {
      review = await Review.create({
        book: book._id,
        user: req.user._id,
        userName: req.user.name,
        rating,
        title,
        comment,
      });
    }

    // Ensure rating recalculation completes before responding
    await Review.recalculateBookRating(book._id);
    const updatedBook = await Book.findById(book._id).select('rating numReviews').lean();

    res.status(201).json({
      success: true,
      message: 'Review saved successfully.',
      data: review,
      bookStats: updatedBook,
    });
  })
);

// DELETE /api/books/:id/reviews/:reviewId - delete own review or admin
router.delete(
  '/:id/reviews/:reviewId',
  protect,
  validateObjectId('id'),
  validateObjectId('reviewId'),
  asyncHandler(async (req, res) => {
    const review = await Review.findOne({ _id: req.params.reviewId, book: req.params.id });
    if (!review) {
      throw new AppError('Review not found.', 404);
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('You can only delete your own reviews.', 403);
    }

    await Review.findOneAndDelete({ _id: review._id });
    await Review.recalculateBookRating(req.params.id);

    const updatedBook = await Book.findById(req.params.id).select('rating numReviews').lean();

    res.json({
      success: true,
      message: 'Review deleted.',
      bookStats: updatedBook,
    });
  })
);

export default router;
