require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ticketwave');
    console.log('Connected to DB');

    await User.deleteMany();
    await Event.deleteMany();

    const admin = await User.create({
      name: 'Admin TicketWave',
      email: 'admin@ticketwave.com',
      password: 'admin123',
      role: 'admin',
      isVerified: true
    });

    const organizer = await User.create({
      name: 'Event Productions Co.',
      email: 'organizer@ticketwave.com',
      password: 'organizer123',
      role: 'organizer',
      isVerified: true
    });

    const user = await User.create({
      name: 'John Doe',
      email: 'user@ticketwave.com',
      password: 'user123',
      role: 'user',
      isVerified: true
    });

    const events = [
      {
        title: 'Neon Nights Music Festival 2025',
        description: 'The biggest electronic music festival of the year featuring world-class DJs, stunning light shows, and an unforgettable atmosphere. Join thousands of music lovers for three nights of pure bliss.',
        shortDescription: 'Three nights of world-class electronic music',
        category: 'music',
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
        banner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200',
        venue: { name: 'Jakarta International Expo', address: 'Jl. Benyamin Sueb', city: 'Jakarta', country: 'Indonesia' },
        startDate: new Date('2025-08-15T18:00:00'),
        endDate: new Date('2025-08-17T23:59:00'),
        organizer: organizer._id,
        status: 'published',
        isFeatured: true,
        tags: ['edm', 'festival', 'nightlife', 'music'],
        ticketTypes: [
          { name: 'Early Bird', price: 299000, quantity: 200, sold: 150 },
          { name: 'Regular', price: 450000, quantity: 500, sold: 200 },
          { name: 'VIP', price: 1200000, quantity: 50, sold: 10 }
        ]
      },
      {
        title: 'Tech Summit Indonesia 2025',
        description: 'The premier technology conference bringing together innovators, entrepreneurs, and tech leaders from across Southeast Asia. Featuring keynotes, workshops, and networking sessions.',
        shortDescription: 'Premier tech conference in Southeast Asia',
        category: 'tech',
        image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800',
        banner: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=1200',
        venue: { name: 'Bali Nusa Dua Convention Center', address: 'BTDC Area, Nusa Dua', city: 'Bali', country: 'Indonesia' },
        startDate: new Date('2025-09-20T09:00:00'),
        endDate: new Date('2025-09-22T18:00:00'),
        organizer: organizer._id,
        status: 'published',
        isFeatured: true,
        tags: ['tech', 'conference', 'startup', 'innovation'],
        ticketTypes: [
          { name: 'Standard', price: 750000, quantity: 1000, sold: 400 },
          { name: 'Premium', price: 2000000, quantity: 100, sold: 45 }
        ]
      },
      {
        title: 'Comedy Night: Stand Up Special',
        description: 'A hilarious evening featuring Indonesia\'s top comedians. Expect side-splitting performances, audience interactions, and unforgettable moments. Perfect for a night out!',
        shortDescription: 'Indonesia\'s funniest comedians all in one night',
        category: 'comedy',
        image: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=800',
        venue: { name: 'Ciputra Artpreneur', address: 'Jl. Let. Jend. S. Parman Kav. 28', city: 'Jakarta', country: 'Indonesia' },
        startDate: new Date('2025-07-28T20:00:00'),
        endDate: new Date('2025-07-28T23:00:00'),
        organizer: organizer._id,
        status: 'published',
        tags: ['comedy', 'standup', 'entertainment'],
        ticketTypes: [
          { name: 'Regular', price: 200000, quantity: 300, sold: 120 },
          { name: 'VIP Front Row', price: 500000, quantity: 50, sold: 30 }
        ]
      },
      {
        title: 'Culinary Festival: Taste of Nusantara',
        description: 'Discover the rich flavors of Indonesian cuisine. Over 100 food stalls, cooking demonstrations by celebrity chefs, and food competitions await you at this spectacular culinary celebration.',
        shortDescription: 'Celebrating the rich flavors of Indonesia',
        category: 'food',
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800',
        venue: { name: 'GBK Sports Complex', address: 'Jl. Pintu Satu Senayan', city: 'Jakarta', country: 'Indonesia' },
        startDate: new Date('2025-08-01T10:00:00'),
        endDate: new Date('2025-08-03T22:00:00'),
        organizer: organizer._id,
        status: 'published',
        tags: ['food', 'culinary', 'culture'],
        ticketTypes: [
          { name: 'Day Pass', price: 50000, quantity: 2000, sold: 800 },
          { name: '3-Day Pass', price: 120000, quantity: 500, sold: 200 }
        ]
      },
      {
        title: 'Badminton World Championship Exhibition',
        description: 'Watch world-class badminton players compete in an exhibition match. Features legends of the sport and current world champions in an exciting showcase event.',
        shortDescription: 'World-class badminton exhibition match',
        category: 'sports',
        image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800',
        venue: { name: 'Istora Senayan', address: 'Jl. Pintu Satu Senayan', city: 'Jakarta', country: 'Indonesia' },
        startDate: new Date('2025-10-10T14:00:00'),
        endDate: new Date('2025-10-10T20:00:00'),
        organizer: organizer._id,
        status: 'published',
        tags: ['sports', 'badminton', 'championship'],
        ticketTypes: [
          { name: 'Tribune', price: 100000, quantity: 5000, sold: 2000 },
          { name: 'Courtside', price: 500000, quantity: 200, sold: 80 }
        ]
      },
      {
        title: 'Art Jakarta 2025',
        description: 'Southeast Asia\'s leading contemporary art fair returns with over 50 galleries from around the world. Discover emerging and established artists through exhibitions, talks, and immersive installations.',
        shortDescription: 'Southeast Asia\'s leading contemporary art fair',
        category: 'arts',
        image: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=800',
        venue: { name: 'Jakarta Convention Center', address: 'Jl. Jenderal Gatot Subroto', city: 'Jakarta', country: 'Indonesia' },
        startDate: new Date('2025-11-05T10:00:00'),
        endDate: new Date('2025-11-09T20:00:00'),
        organizer: organizer._id,
        status: 'published',
        isFeatured: true,
        tags: ['art', 'gallery', 'contemporary', 'culture'],
        ticketTypes: [
          { name: 'General', price: 150000, quantity: 3000, sold: 500 },
          { name: 'VIP Preview', price: 2500000, quantity: 100, sold: 20 }
        ]
      }
    ];

    await Event.insertMany(events);
    console.log('Seeded successfully!');
    console.log('Admin: admin@ticketwave.com / admin123');
    console.log('Organizer: organizer@ticketwave.com / organizer123');
    console.log('User: user@ticketwave.com / user123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
