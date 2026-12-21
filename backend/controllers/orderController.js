import Order from '../models/Order.js';
import { isDbConnected } from '../config/db.js';
import { generateId, memoryStore } from '../utils/memoryStore.js';
import { calculateOrderTotals } from '../utils/orderPricing.js';
import { findUserById, persistUserRecord } from '../utils/userStoreHelper.js';

const formatOrder = (o) => ({
  id: o.razorpayOrderId || String(o._id || o.id),
  _id: String(o._id || o.id),
  date: o.createdAt || o.date || new Date().toISOString(),
  items: o.items || [],
  total: o.amount ?? o.total ?? 0,
  amount: o.amount ?? o.total ?? 0,
  status: o.orderStatus || o.paymentStatus || 'Confirmed',
  paymentStatus: o.paymentStatus || 'pending',
  paymentMethod: o.paymentMethod || 'cod',
  address: o.address || {}
});

export async function getMyOrders(req, res) {
  try {
    let orders;
    if (isDbConnected()) {
      orders = await Order.find({
        $or: [{ userId: req.user.id }, { userEmail: req.user.email }]
      })
        .sort({ createdAt: -1 })
        .lean();
    } else {
      orders = memoryStore.orders
        .filter((o) => String(o.userId) === String(req.user.id) || o.userEmail === req.user.email)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return res.json({ orders: orders.map(formatOrder) });
  } catch {
    return res.status(500).json({ message: 'Unable to fetch your orders.' });
  }
}

export async function getOrderById(req, res) {
  try {
    const { id } = req.params;
    let order;

    if (isDbConnected()) {
      order = await Order.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { razorpayOrderId: id }],
        userId: req.user.id
      }).lean();
    } else {
      order = memoryStore.orders.find(
        (o) => (String(o._id) === id || o.razorpayOrderId === id) && String(o.userId) === String(req.user.id)
      );
    }

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    return res.json({ order: formatOrder(order) });
  } catch {
    return res.status(500).json({ message: 'Unable to fetch order details.' });
  }
}

export async function createCodOrder(req, res) {
  try {
    const { items, address } = req.body;
    if (!address || !address.name || !address.phone || !address.line || !address.city || !address.pincode) {
      return res.status(400).json({ message: 'Please fill in all required delivery address fields.' });
    }

    const { total, items: normalizedItems } = calculateOrderTotals(items);
    const orderCode = `JZ-COD-${Date.now()}`;

    let createdOrder;
    if (isDbConnected()) {
      createdOrder = await Order.create({
        userId: req.user.id,
        userEmail: req.user.email,
        razorpayOrderId: orderCode,
        amount: total,
        items: normalizedItems,
        address,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        orderStatus: 'Confirmed (Cash on Delivery)'
      });
    } else {
      createdOrder = {
        _id: generateId(),
        userId: req.user.id,
        userEmail: req.user.email,
        razorpayOrderId: orderCode,
        amount: total,
        items: normalizedItems,
        address,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        orderStatus: 'Confirmed (Cash on Delivery)',
        createdAt: new Date().toISOString()
      };
      memoryStore.orders.unshift(createdOrder);
    }

    const user = await findUserById(req.user.id);
    if (user) {
      user.cart = [];
      await persistUserRecord(user);
    }

    return res.status(201).json({
      message: 'Order placed successfully!',
      order: formatOrder(createdOrder)
    });
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Unable to place order.' });
  }
}
