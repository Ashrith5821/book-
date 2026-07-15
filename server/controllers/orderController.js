const Order = require('../models/Order');
const Book = require('../models/Book');
const Coupon = require('../models/Coupon');

/**
 * Order Controller
 * Handles order creation, retrieval, and management
 */

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, couponCode } = req.body;

    if (!items || items.length === 0) {
      res.status(400);
      throw new Error('No items in order');
    }

    // Calculate subtotal from actual book prices
    let subtotal = 0;
    const orderItems = [];
    for (const item of items) {
      const book = await Book.findById(item.book);
      if (!book) {
        res.status(404);
        throw new Error(`Book not found: ${item.book}`);
      }
      if (book.stock < item.quantity) {
        res.status(400);
        throw new Error(`Insufficient stock for: ${book.title}`);
      }

      const price = book.discount > 0 ? book.price * (1 - book.discount / 100) : book.price;
      subtotal += price * item.quantity;

      orderItems.push({
        book: book._id,
        title: book.title,
        author: book.author,
        coverImage: book.coverImage,
        quantity: item.quantity,
        price,
      });

      // Reduce stock
      book.stock -= item.quantity;
      await book.save();
    }

    // Apply coupon if provided
    let couponDiscount = { code: '', amount: 0 };
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && coupon.expiryDate > new Date()) {
        couponDiscount.code = coupon.code;
        couponDiscount.amount = subtotal * (coupon.discountPercent / 100);
      }
    }

    const shippingCost = subtotal > 50 ? 0 : 5.99;
    const totalAmount = subtotal + shippingCost - couponDiscount.amount;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      shippingCost,
      couponDiscount,
      totalAmount,
    });

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email').populate('items.book');
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }
    // Only allow user who placed the order or admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized');
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    order.status = req.body.status;
    if (req.body.status === 'delivered') {
      order.deliveredAt = new Date();
    }

    const updated = await order.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort('-createdAt');
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get admin stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res, next) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const totalUsers = (await require('../models/User').countDocuments());
    const totalBooks = await Book.countDocuments();

    // Monthly sales for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlySales = await Order.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      pendingOrders,
      totalUsers,
      totalBooks,
      monthlySales,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Validate coupon
// @route   POST /api/orders/validate-coupon
// @access  Private
const validateCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon) {
      res.status(404);
      throw new Error('Invalid coupon code');
    }
    if (coupon.expiryDate < new Date()) {
      res.status(400);
      throw new Error('Coupon has expired');
    }

    res.json({ discountPercent: coupon.discountPercent, code: coupon.code });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
  getAdminStats,
  validateCoupon,
};
