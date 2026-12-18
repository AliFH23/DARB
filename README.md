# DARB (دَرْب) — Smart Freight Network

An intercity freight and backhaul platform for Jordan. Shippers post loads, carriers already
driving the corridor (Aqaba, Amman, Zarqa, Irbid) bid on them, and every delivery closes with
a 4-digit OTP held only by the shipper — cutting empty return trips.

**Stack:** PostgreSQL · Express.js · React · Node.js · Material UI
**UI language:** Arabic (RTL), with light and dark themes.

---

## Features

**Users** (one role, acting as shipper and/or carrier)
- Post loads with route, weight, required truck type, pickup date, budget and photo
- Browse open loads with search, origin/destination/truck-type filters and pagination
- Bid with a specific truck — capacity and truck type are validated against the cargo
- Accept one bid → other bids are rejected automatically and a delivery OTP is generated
- Carrier starts the trip, then confirms delivery by entering the OTP (locked after 5 failed attempts)
- Manage trucks with images; profile with avatar and password change

**Admins**
- Platform overview: totals, shipments by status, busiest routes, recent activity
- Users: search/filter, verify, suspend (revokes all sessions instantly) and reactivate
- Full CRUD on truck categories, shipments (status changes follow the lifecycle) and bids
- Confirmation dialogs before every destructive action

---

## Architecture

```
React (Vite, MUI, RTL) ──Axios (withCredentials)──► Express REST API ──pg──► PostgreSQL
     │                                                  │
     ├─ AuthContext + silent token refresh              ├─ routes → controllers → services
     ├─ ThemeMode / Notification contexts               ├─ middleware: auth, RBAC, Joi, Multer, errors
     └─ Lazy-loaded pages, reusable components          └─ SQL migrations + seed scripts
```

### Shipment lifecycle
```
pending ──accept bid──► accepted ──start──► in_transit ──verify OTP──► delivered
   └──────────── cancel ────────────┘
```
Transitions are enforced by a state machine in the service layer **and** by database
constraints (e.g. an accepted shipment must have a carrier; the OTP is cleared on delivery).

### Security
- Passwords hashed with bcrypt; JWT access (15 min) + refresh (7 days) tokens in **HttpOnly cookies**
- Refresh token **rotation** with **reuse detection** (a reused token revokes every session); only SHA-256 hashes are stored
- Role-based access control, ownership checks on every mutation (prevents IDOR)
- Parameterized queries everywhere, Joi validation with unknown-field stripping, Helmet, strict CORS
- Image uploads limited to JPG/PNG/WEBP up to 2 MB, stored under random names
- Bid acceptance runs in a single transaction with row locks; a partial unique index guarantees one accepted bid per shipment

---

## Project structure

```
DARB/
├── backend/
│   ├── src/
│   │   ├── config/        env + database pool
│   │   ├── db/            migrations/, seeds/, migrate.js, seed.js
│   │   ├── routes/        URL → middleware chain → controller
│   │   ├── controllers/   HTTP in/out only
│   │   ├── services/      business logic + SQL
│   │   ├── middleware/    auth, RBAC, validation, uploads, errors
│   │   ├── validators/    Joi schemas
│   │   └── utils/         ApiError, tokens, cookies, pagination, state machine
│   ├── uploads/
│   └── requests.http      REST Client collection for every endpoint
└── frontend/
    └── src/
        ├── api/           Axios instance, refresh interceptor, endpoint modules
        ├── components/    DataTable, ConfirmDialog, SearchFilterBar, PaginationBar, ImageUpload…
        ├── context/       Auth, ThemeMode, Notification
        ├── hooks/         useAuth, useFetch, useListParams, useDebounce…
        ├── layouts/       PublicLayout, UserLayout, AdminLayout (shared DashboardShell)
        ├── pages/         public/, auth/, user/, admin/, system/
        ├── routes/        ProtectedRoute, GuestRoute
        └── theme/         design tokens, MUI theme, RTL cache
```

---

## Getting started

### Prerequisites
- Node.js 20+
- PostgreSQL 15+

### 1. Database
```bash
psql -U postgres -c "CREATE DATABASE darb_db;"
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # then fill in the values
npm install
npm run migrate             # creates all tables
npm run seed                # demo users, trucks, shipments and bids
npm run dev                 # http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

### Useful scripts
| Command | Where | What it does |
|---|---|---|
| `npm run migrate` | backend | Applies new migrations only (tracked in `schema_migrations`) |
| `npm run migrate:fresh` | backend | Drops everything and re-applies all migrations (dev only) |
| `npm run seed` | backend | Resets demo data |
| `npm run db:reset` | backend | `migrate:fresh` + `seed` |
| `npm run build` | frontend | Production build |

---

## Environment variables

### `backend/.env`
| Variable | Example | Description |
|---|---|---|
| `NODE_ENV` | `development` | `production` enables secure cross-site cookies |
| `PORT` | `5000` | API port |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |
| `DB_HOST` / `DB_PORT` | `localhost` / `5432` | PostgreSQL connection |
| `DB_USER` / `DB_PASSWORD` / `DB_NAME` | `postgres` / `…` / `darb_db` | |
| `DB_SSL` | `false` | Set `true` for hosted databases |
| `JWT_ACCESS_SECRET` | long random string | Signs access tokens |
| `JWT_REFRESH_SECRET` | another long random string | Signs refresh tokens |
| `ACCESS_TOKEN_TTL_MINUTES` | `15` | |
| `REFRESH_TOKEN_TTL_DAYS` | `7` | |

Generate secrets with:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### `frontend/.env`
| Variable | Example |
|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` |

---

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@darb.jo` | `Admin123!` |
| Shipper | `lina@darb.jo` | `Password123!` |
| Shipper | `rami@darb.jo` | `Password123!` |
| Carrier | `omar@darb.jo` | `Password123!` |
| Carrier | `sami@darb.jo` | `Password123!` |
| Suspended | `nour@darb.jo` | `Password123!` |

The login page has one-click buttons to fill these in.

---

## API overview

All responses share one shape: `{ success, message, data, meta? }` on success and
`{ success: false, message, errors? }` on failure.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register` · `login` · `refresh` · `logout` · `GET /api/auth/me` |
| Profile | `PATCH /api/users/me` · `PATCH /api/users/me/password` |
| Categories | `GET /api/categories` (public) · `POST/PATCH/DELETE` (admin) |
| Trucks | `GET /api/trucks/mine` · `POST /api/trucks` · `PATCH/DELETE /api/trucks/:id` |
| Shipments | `GET /api/shipments/open` · `mine` · `assigned` · `:id` · `POST /api/shipments` · `PATCH :id` · `PATCH :id/cancel` · `PATCH :id/start` · `POST :id/regenerate-otp` · `POST :id/verify-delivery` |
| Bids | `GET/POST /api/shipments/:id/bids` · `GET /api/bids/mine` · `POST /api/bids/:id/accept` · `DELETE /api/bids/:id` |
| Admin | `GET /api/admin/stats` · users, shipments and bids management under `/api/admin/*` |

The full request collection lives in [`backend/requests.http`](backend/requests.http)
(VS Code REST Client).

---

## Author

**Ali Harb** — Full-Stack Developer (PERN / MERN)
[LinkedIn](https://www.linkedin.com/in/ali-f-harb) · [GitHub](https://github.com/AliFH23)