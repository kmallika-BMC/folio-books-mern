import express from 'express';
import rateLimit from 'express-rate-limit';
import { User } from '../models/User.js';
import { Book } from '../models/Book.js';
import { protect, signToken, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';
import { validate, validateObjectId } from '../middleware/validate.js';
import { registerSchema, loginSchema, profileUpdateSchema } from '../validators/schemas.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const user = await User.create({ name, email, password, role: 'user' });
    const token = signToken(user);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      token,
      user: user.toSafeJSON(),
    });
  })
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    res.json({
      success: true,
      token,
      user: user.toSafeJSON(),
    });
  })
);

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Signed out successfully.' });
});

router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      user: req.user.toSafeJSON(),
    });
  })
);

router.put(
  '/profile',
  protect,
  validate(profileUpdateSchema),
  asyncHandler(async (req, res) => {
    const { name, phone, defaultAddress } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (defaultAddress !== undefined) {
      updates.defaultAddress = {
        ...req.user.defaultAddress?.toObject?.(),
        ...defaultAddress,
      };
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeJSON(),
    });
  })
);

router.get(
  '/wishlist',
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json({
      success: true,
      data: user.wishlist || [],
    });
  })
);

router.post(
  '/wishlist/:bookId',
  protect,
  validateObjectId('bookId'),
  asyncHandler(async (req, res) => {
    const { bookId } = req.params;
    const book = await Book.findById(bookId).select('_id');
    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    const alreadySaved = req.user.wishlist.some((id) => id.toString() === bookId);
    // Atomic update prevents duplicate wishlist entries under concurrent requests
    const update = alreadySaved
      ? { $pull: { wishlist: book._id } }
      : { $addToSet: { wishlist: book._id } };

    const updated = await User.findByIdAndUpdate(req.user._id, update, {
      returnDocument: 'after',
    }).select('wishlist');

    res.json({
      success: true,
      wishlisted: !alreadySaved,
      wishlist: updated.wishlist,
    });
  })
);

router.delete(
  '/wishlist/:bookId',
  protect,
  validateObjectId('bookId'),
  asyncHandler(async (req, res) => {
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { wishlist: req.params.bookId } },
      { returnDocument: 'after' }
    ).select('wishlist');

    res.json({
      success: true,
      message: 'Removed from wishlist.',
      wishlist: updated.wishlist,
    });
  })
);

export default router;
