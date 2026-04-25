const mongoose = require('mongoose');

const ticketTypeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  sold: { type: Number, default: 0 },
  description: { type: String, default: '' },
  maxPerOrder: { type: Number, default: 10 }
});

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  shortDescription: { type: String, default: '' },
  category: {
    type: String,
    enum: ['music', 'sports', 'arts', 'food', 'tech', 'business', 'comedy', 'film', 'other'],
    required: true
  },
  image: { type: String, default: '' },
  banner: { type: String, default: '' },
  venue: {
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    country: { type: String, required: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ticketTypes: [ticketTypeSchema],
  status: { type: String, enum: ['draft', 'published', 'cancelled', 'completed'], default: 'draft' },
  isFeatured: { type: Boolean, default: false },
  tags: [{ type: String }],
  totalAttendees: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

eventSchema.virtual('isAvailable').get(function () {
  return this.status === 'published' && new Date() < this.startDate;
});

eventSchema.virtual('totalCapacity').get(function () {
  return this.ticketTypes.reduce((sum, t) => sum + t.quantity, 0);
});

eventSchema.virtual('totalSold').get(function () {
  return this.ticketTypes.reduce((sum, t) => sum + t.sold, 0);
});

module.exports = mongoose.model('Event', eventSchema);
