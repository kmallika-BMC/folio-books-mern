import express from 'express';
import crypto from 'crypto';
import { Order } from '../models/Order.js';
import { Book } from '../models/Book.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validate, validateObjectId } from '../middleware/validate.js';
import { orderCreateSchema, orderStatusSchema } from '../validators/schemas.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

const TAX_RATE = 0.08;
const FREE_SHIPPING_THRESHOLD = 45;
const STANDARD_SHIPPING = 5.99;

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FL-${datePart}-${randPart}`;
};

// POST /api/orders - place an order with server-side pricing & stock updates
router.post(
  '/',
  protect,
  validate(orderCreateSchema),
  asyncHandler(async (req, res) => {
    const { items, shippingAddress, paymentMethod, notes } = req.body;

    // Merge duplicate bookIds if any
    const qtyByBook = new Map();
    for (const item of items) {
      qtyByBook.set(item.bookId, (qtyByBook.get(item.bookId) || 0) + item.quantity);
    }

    const decremented = [];
    const orderItems = [];

    try {
      for (const [bookId, quantity] of qtyByBook.entries()) {
        const updatedBook = await Book.findOneAndUpdate(
          { _id: bookId, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { returnDocument: 'after' }
        );

        if (!updatedBook) {
          const exists = await Book.findById(bookId).select('title stock').lean();
          if (!exists) {
            throw new AppError('One of the books in your cart is no longer available.', 404);
          }
          throw new AppError(
            `Insufficient stock for "${exists.title}". Only ${exists.stock} left.`,
            409
          );
        }

        decremented.push({ bookId, quantity });
        orderItems.push({
          book: updatedBook._id,
          title: updatedBook.title,
          author: updatedBook.author,
          coverImage: updatedBook.coverImage || '',
          accentColor: updatedBook.accentColor || '#1e3a2f',
          price: updatedBook.price,
          quantity,
        });
      }
    } catch (error) {
      // Compensating rollback for any already-decremented stock items
      await Promise.all(
        decremented.map((d) =>
          Book.findByIdAndUpdate(d.bookId, { $inc: { stock: d.quantity } })
        )
      );
      throw error;
    }

    const subtotal = Number(
      orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
    );
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
    const tax = Number((subtotal * TAX_RATE).toFixed(2));
    const total = Number((subtotal + shipping + tax).toFixed(2));

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      subtotal,
      shipping,
      tax,
      total,
      status: paymentMethod === 'cod' ? 'pending' : 'processing',
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      data: order,
    });
  })
);

// GET /api/orders/my - current user's orders
router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  })
);

// GET /api/orders - all orders (admin only)
router.get(
  '/',
  protect,
  restrictTo('admin'),
  asyncHandler(async (req, res) => {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { status } : {};

    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  })
);

// GET /api/orders/:id - single order (owner or admin)
router.get(
  '/:id',
  protect,
  validateObjectId('id'),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email').lean();
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    const ownerId = order.user?._id?.toString() || order.user?.toString();
    if (ownerId !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('You do not have permission to view this order.', 403);
    }

    res.json({ success: true, data: order });
  })
);

// PATCH /api/orders/:id/cancel - cancel own order while pending/processing
router.patch(
  '/:id/cancel',
  protect,
  validateObjectId('id'),
  asyncHandler(async (req, res) => {
    // Atomically transition only if owned by user and still cancellable
    const cancelledOrder = await Order.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
        status: { $in: ['pending', 'processing'] },
      },
      {
        $set: { status: 'cancelled', paymentStatus: 'refunded' },
      },
      { returnDocument: 'after' }
    );

    if (!cancelledOrder) {
      const existing = await Order.findById(req.params.id).select('user status').lean();
      if (!existing) {
        throw new AppError('Order not found.', 404);
      }
      if (existing.user.toString() !== req.user._id.toString()) {
        throw new AppError('You can only cancel your own orders.', 403);
      }
      throw new AppError(
        `Orders with status "${existing.status}" can no longer be cancelled.`,
        409
      );
    }

    await Promise.all(
      cancelledOrder.items.map((item) =>
        Book.findByIdAndUpdate(item.book, { $inc: { stock: item.quantity } })
      )
    );

    res.json({
      success: true,
      message: 'Order cancelled and items restocked.',
      data: cancelledOrder,
    });
  })
);

// PATCH /api/orders/:id/status - update order status (admin only)
router.patch(
  '/:id/status',
  protect,
  restrictTo('admin'),
  validateObjectId('id'),
  validate(orderStatusSchema),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    const previousStatus = order.status;
    order.status = req.body.status;

    if (req.body.status === 'cancelled' && previousStatus !== 'cancelled') {
      order.paymentStatus = 'refunded';
      // Restock items when cancelling
      await Promise.all(
        order.items.map((item) =>
          Book.findByIdAndUpdate(item.book, { $inc: { stock: item.quantity } })
        )
      );
    } else if (req.body.status === 'delivered') {
      order.paymentStatus = 'paid';
    }

    await order.save();

    res.json({
      success: true,
      message: 'Order status updated.',
      data: order,
    });
  })
);

export default router;
