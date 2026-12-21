import Razorpay from 'razorpay';
import crypto from 'crypto';
import Order from '../models/Order.js';
import { isDbConnected } from '../config/db.js';
import { generateId, memoryStore } from '../utils/memoryStore.js';
import { calculateOrderTotals } from '../utils/orderPricing.js';
import { findUserById, persistUserRecord } from '../utils/userStoreHelper.js';

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId.includes('xxxxxxxxxx') || keySecret.includes('your_razorpay')) {
    throw new Error('Razorpay keys are not configured in backend/.env. You can use Cash on Delivery instead.');
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

export async function createPaymentOrder(req, res) {
  try {
    const { total } = calculateOrderTotals(req.body.items);
    const amountInPaise = total * 100;
    const order = await getRazorpayClient().orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `jz_${Date.now()}`
    });

    return res.json({ ...order, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Unable to create payment order.' });
  }
}

export async function verifyPayment(req, res) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, items, address } = req.body;
    const client = getRazorpayClient();

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const actual = Buffer.from(razorpay_signature || '');
    const wanted = Buffer.from(expected);
    const signatureValid = actual.length === wanted.length && crypto.timingSafeEqual(wanted, actual);

    const gatewayOrder = signatureValid ? await client.orders.fetch(razorpay_order_id) : null;
    const { total, items: normalizedItems } = calculateOrderTotals(items);
    const expectedAmount = total * 100;

    const verified = Boolean(
      signatureValid &&
        gatewayOrder &&
        gatewayOrder.amount === expectedAmount &&
        gatewayOrder.currency === 'INR' &&
        gatewayOrder.status === 'paid'
    );

    let savedOrder = null;
    if (verified) {
      if (isDbConnected()) {
        savedOrder = await Order.findOneAndUpdate(
          { razorpayOrderId: razorpay_order_id },
          {
            userId: req.user.id,
            userEmail: req.user.email,
            razorpayOrderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            amount: gatewayOrder.amount / 100,
            items: normalizedItems,
            address: address || {},
            paymentMethod: 'razorpay',
            paymentStatus: 'paid',
            orderStatus: 'Paid & Confirmed'
          },
          { upsert: true, new: true }
        );
      } else {
        savedOrder = {
          _id: generateId(),
          userId: req.user.id,
          userEmail: req.user.email,
          razorpayOrderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          amount: gatewayOrder.amount / 100,
          items: normalizedItems,
          address: address || {},
          paymentMethod: 'razorpay',
          paymentStatus: 'paid',
          orderStatus: 'Paid & Confirmed',
          createdAt: new Date().toISOString()
        };
        memoryStore.orders.unshift(savedOrder);
      }

      const user = await findUserById(req.user.id);
      if (user) {
        user.cart = [];
        await persistUserRecord(user);
      }
    }

    return res.status(verified ? 200 : 400).json({
      verified,
      message: verified ? 'Payment verified & order confirmed!' : 'Payment verification failed.',
      order: savedOrder
    });
  } catch (err) {
    return res.status(400).json({ verified: false, message: err.message || 'Payment verification failed.' });
  }
}
