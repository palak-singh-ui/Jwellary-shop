import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userEmail: { type: String, lowercase: true },
    razorpayOrderId: { type: String, unique: true, sparse: true },
    paymentId: { type: String },
    amount: { type: Number, required: true },
    items: { type: Array, default: [] },
    address: { type: Object, default: {} },
    paymentMethod: { type: String, default: 'razorpay' },
    paymentStatus: { type: String, default: 'paid' },
    orderStatus: { type: String, default: 'Confirmed' }
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
