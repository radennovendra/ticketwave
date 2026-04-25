const Order = require('../models/Order');
const Event = require('../models/Event');
const QRCode = require('qrcode');

// @POST /api/orders
exports.createOrder = async (req, res) => {
  try {
    const { eventId, ticketTypeId, quantity, attendees } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    const ticketType = event.ticketTypes.id(ticketTypeId);
    if (!ticketType) return res.status(404).json({ success: false, message: 'Ticket type not found' });

    const available = ticketType.quantity - ticketType.sold;
    if (quantity > available) {
      return res.status(400).json({ success: false, message: `Only ${available} tickets available` });
    }

    const subtotal = ticketType.price * quantity;
    const serviceFee = Math.round(subtotal * 0.05 * 100) / 100;
    const total = subtotal + serviceFee;

    // Generate tickets with QR codes
    const tickets = [];
    for (let i = 0; i < quantity; i++) {
      const holderName = attendees?.[i]?.name || req.user.name;
      const holderEmail = attendees?.[i]?.email || req.user.email;
      const ticketCode = 'TW' + Date.now() + i + Math.random().toString(36).substr(2, 4).toUpperCase();
      const qrCode = await QRCode.toDataURL(JSON.stringify({ code: ticketCode, event: eventId }));
      tickets.push({ ticketCode, ticketType: ticketType.name, holderName, holderEmail, qrCode, status: 'valid' });
    }

    const order = await Order.create({
      user: req.user._id,
      event: eventId,
      tickets,
      quantity,
      subtotal,
      serviceFee,
      total,
      status: 'confirmed',
      ticketTypeId,
      ticketTypeName: ticketType.name,
      ticketPrice: ticketType.price
    });

    // Update sold count
    ticketType.sold += quantity;
    event.totalAttendees += quantity;
    await event.save();

    const populatedOrder = await Order.findById(order._id).populate('event', 'title startDate venue image');
    res.status(201).json({ success: true, order: populatedOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/orders/myorders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('event', 'title startDate endDate venue image category')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/orders/:id
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('event', 'title startDate endDate venue image organizer')
      .populate('user', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/orders/event/:eventId  (organizer)
exports.getEventOrders = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const orders = await Order.find({ event: req.params.eventId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PUT /api/orders/:id/cancel
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (order.status !== 'confirmed') {
      return res.status(400).json({ success: false, message: 'Order cannot be cancelled' });
    }
    order.status = 'cancelled';
    order.tickets.forEach(t => (t.status = 'cancelled'));
    await order.save();

    // Restore ticket count
    const event = await Event.findById(order.event);
    if (event) {
      const ticketType = event.ticketTypes.id(order.ticketTypeId);
      if (ticketType) ticketType.sold = Math.max(0, ticketType.sold - order.quantity);
      event.totalAttendees = Math.max(0, event.totalAttendees - order.quantity);
      await event.save();
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/orders/admin/all
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('event', 'title startDate')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
