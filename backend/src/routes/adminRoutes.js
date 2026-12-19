import express from 'express';
import { Book } from '../models/Book.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.use(protect, restrictTo('admin'));

// GET /api/admin/dashboard
router.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const [
      totalBooks,
      lowStockBooks,
      outOfStockBooks,
      totalUsers,
      orderStats,
      revenueStats,
      genreDistribution,
      recentOrders,
      inventoryValueAgg,
    ] = await Promise.all([
      Book.countDocuments(),
      Book.countDocuments({ stock: { $gt: 0, $lte: 5 } }),
      Book.countDocuments({ stock: 0 }),
      User.countDocuments({ role: 'user' }),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$total' },
            totalOrders: { $sum: 1 },
            avgOrderValue: { $avg: '$total' },
          },
        },
      ]),
      Book.aggregate([
        { $group: { _id: '$genre', count: { $sum: 1 }, stock: { $sum: '$stock' } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Book.aggregate([
        { $group: { _id: null, value: { $sum: { $multiply: ['$price', '$stock'] } } } },
      ]),
    ]);

    const rev = revenueStats[0] || { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0 };
    const ordersByStatus = orderStats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        metrics: {
          totalBooks,
          lowStockBooks,
          outOfStockBooks,
          totalUsers,
          totalOrders: rev.totalOrders,
          totalRevenue: Number((rev.totalRevenue || 0).toFixed(2)),
          avgOrderValue: Number((rev.avgOrderValue || 0).toFixed(2)),
          inventoryValue: Number((inventoryValueAgg[0]?.value || 0).toFixed(2)),
        },
        ordersByStatus,
        genreDistribution,
        recentOrders,
      },
    });
  })
);

export default router;
