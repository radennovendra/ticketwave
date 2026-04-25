const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const ticketSchema = new mongoose.Schema({
  ticketCode: { type: String, default: () => uuidv4().toUpperCase().replace(/-/g, '').slice(0, 12) },
  ticketType: { type: String, required: true },
  holderName: { type: String, required: true },
  holderEmail: { type: String, required: true },
  status: { type: String, enum: ['valid', 'used', 'cancelled'], default: 'valid' },
  qrCode: { type: String, default: '' },
  checkedInAt: { type: Date }
});

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, default: () => 'TW' + Date.now() },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  tickets: [ticketSchema],
  quantity: { type: Number, required: true },
  subtotal: { type: Number, required: true },
  serviceFee: { type: Number, default: 0 },
  total: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  paymentMethod: { type: String, default: 'stripe' },
  paymentIntentId: { type: String },
  ticketTypeId: { type: mongoose.Schema.Types.ObjectId },
  ticketTypeName: { type: String },
  ticketPrice: { type: Number },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
