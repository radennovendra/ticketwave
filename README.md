# 🎫 TicketWave — Fullstack Event Ticketing Platform

A production-ready event ticketing platform with booking, payments, and admin dashboard.

## Tech Stack

### Backend
- **Node.js + Express** — REST API
- **Prisma ORM** — Database layer
- **PostgreSQL** — Primary database
- **Redis** — Session & caching
- **JWT** — Authentication
- **Stripe** — Payment processing
- **Nodemailer** — Email notifications
- **Multer + Cloudinary** — Image uploads

### Frontend
- **React 18 + Vite** — UI framework
- **TailwindCSS** — Styling
- **Zustand** — State management
- **React Query** — Server state
- **React Router v6** — Routing
- **Stripe.js** — Payment UI
- **Framer Motion** — Animations

## Project Structure

```
ticketwave/
├── backend/                  # Express API
│   ├── prisma/
│   │   └── schema.prisma     # DB schema
│   └── src/
│       ├── config/           # App config
│       ├── controllers/      # Route handlers
│       ├── middleware/       # Auth, error, upload
│       ├── models/           # Business logic
│       ├── routes/           # API routes
│       └── utils/            # Helpers
└── frontend/                 # React app
    └── src/
        ├── components/       # UI components
        ├── pages/            # Route pages
        ├── hooks/            # Custom hooks
        ├── store/            # Zustand stores
        ├── utils/            # API client, helpers
        └── types/            # TypeScript types
```

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- Stripe account
- Cloudinary account (optional)

### 1. Clone & Install

```bash
git clone https://github.com/your-org/ticketwave.git
cd ticketwave

# Install backend deps
cd backend && npm install

# Install frontend deps
cd ../frontend && npm install
```

### 2. Environment Setup

**Backend** — copy `backend/.env.example` to `backend/.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/ticketwave"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
CLOUDINARY_URL="cloudinary://..."
SMTP_HOST="smtp.mailtrap.io"
SMTP_PORT=587
SMTP_USER="your-smtp-user"
SMTP_PASS="your-smtp-pass"
CLIENT_URL="http://localhost:5173"
PORT=3000
```

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_URL="http://localhost:3000/api"
VITE_STRIPE_PUBLIC_KEY="pk_test_..."
```

### 3. Database Setup

```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
```

### 4. Run Development

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

App runs at:
- Frontend: http://localhost:5173
- API: http://localhost:3000/api
- Prisma Studio: `npx prisma studio`

## API Documentation

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh token |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Get current user |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/events | List all events |
| GET | /api/events/:id | Get event detail |
| POST | /api/events | Create event (organizer) |
| PUT | /api/events/:id | Update event |
| DELETE | /api/events/:id | Delete event |
| GET | /api/events/search | Search events |

### Tickets
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/tickets/book | Book tickets |
| GET | /api/tickets/my | My tickets |
| GET | /api/tickets/:id | Ticket detail |
| POST | /api/tickets/:id/cancel | Cancel ticket |
| GET | /api/tickets/:id/qr | Get QR code |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/payments/create-intent | Create payment intent |
| POST | /api/payments/webhook | Stripe webhook |
| GET | /api/payments/history | Payment history |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/dashboard | Dashboard stats |
| GET | /api/admin/users | All users |
| GET | /api/admin/events | All events |
| PUT | /api/admin/events/:id/approve | Approve event |

## Deployment

### Docker
```bash
docker-compose up -d
```

### Manual (Production)
```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
# Serve dist/ with nginx or CDN
```

## License
MIT
