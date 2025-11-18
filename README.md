# VishalMart – Store Ratings Platform

A full-stack coding challenge that delivers a role-based ratings platform for stores. Users can register, browse stores, and submit ratings. Store owners monitor feedback, while system administrators manage the directory and see overall metrics.

## Tech Stack

- **Backend:** Node.js, Express 5, Prisma ORM, PostgreSQL, JWT, Zod
- **Frontend:** React 18, Vite, React Router, Axios, TanStack Query

## Architecture

```
VishalMart
├── backend
│   ├── server.js               # Express app entry
│   ├── prisma/                 # Prisma schema + migrations
│   └── src/
│       ├── controllers/        # Route handlers
│       ├── services/           # Business logic + Prisma access
│       ├── routes/             # Express routers per domain
│       ├── middlewares/        # Auth + role guards
│       └── validations/        # Zod schemas for payloads
└── frontend
    ├── src/
    │   ├── api/                # Axios client + endpoint wrappers
    │   ├── components/
    │   ├── context/            # Auth provider (localStorage session)
    │   ├── pages/              # Dashboards per role
    │   └── App.jsx             # Router & protected routes
    └── public/
```

## Features by Role

| Role | Capabilities |
|------|--------------|
| **Normal User** | Self sign-up, login, update password, list & search stores, view overall/user ratings, submit/update ratings per store, logout |
| **Store Owner** | Login, update password, dashboard listing their stores, see every user rating with averages, logout |
| **System Admin** | Login, update password, dashboard stats (users/stores/ratings), create users (any role) & stores, filter/sort/paginate users and stores, view store-owner metrics, logout |

All tables support sorting/filtering. Validation rules enforce: name (20–60 chars), address (≤400 chars), password (8–16 chars, 1 uppercase, 1 special), rating (1–5), emails via Zod `email()`.

## Backend Setup

1. **Environment**

   Create `backend/.env`:
   ```dotenv
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
   JWT_SECRET="replace-with-strong-secret"
   ```

2. **Install & migrate**
   ```bash
   cd backend
   npm install
   npx prisma migrate deploy   # or migrate dev during development
   ```

3. **Run**
   ```bash
   npm run dev   # nodemon
   # or
   npm start
   ```

### Key Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/auth/signup` | Normal user registration | Public |
| POST | `/auth/login` | Returns JWT + user profile | Public |
| PATCH | `/auth/password` | Update current user password | Any authenticated |
| POST | `/admin/create-user` | Admin creates user (any role) | ADMIN |
| POST | `/admin/create-store` | Admin creates store + owner mapping | ADMIN |
| GET | `/admin/dashboard` | Counts for users/stores/ratings | ADMIN |
| GET | `/admin/users` | Filter/sort/paginate users | ADMIN |
| GET | `/admin/users/:id` | User details + rating summary (owners) | ADMIN |
| GET | `/admin/stores` | Filter/sort stores + owner info | ADMIN |
| GET | `/store` | List/search stores, include caller’s rating | USER / ADMIN / STORE_OWNER |
| GET | `/store/my-ratings` | Store owner dashboard data | STORE_OWNER |
| POST | `/rating/submit` | Create/update rating for a store | USER |

Authentication is via `Authorization: Bearer <token>` header; `auth.middleware` verifies JWT and `role.middleware` enforces role access.

## Frontend Setup

1. **Environment**

   Create `frontend/.env` (or `.env.local`):
   ```dotenv
   VITE_API_URL="http://localhost:3000"
   ```

2. **Install & run**
   ```bash
   cd frontend
   npm install
   npm run dev      # Vite dev server with HMR
   npm run build    # production bundle
   npm run preview  # serve built files locally
   ```

### Deployed Frontend

- Hosted at: [https://vishalmart.vercel.app](https://vishalmart.vercel.app)

Use the credentials below to explore each role:

| Role | Email | Password |
|------|-------|----------|
| Administrator | `test1234@gmail.com` | `Hello@123` |
| Store Owner | `test_user1@gmail.com` | `Hello@123` |
| Normal User | `test12345@gmail.com` | `Hello@123` |

Normal users can self-register via the signup page; admins can create additional users and store owners from the dashboard.

## Frontend Highlights

- **AuthContext** wraps Router, stores JWT/user in `localStorage`, exposes `login`, `logout`, `signup`, and `updatePassword`.
- **PrivateRoute** ensures only authenticated users access `/dashboard`, optionally restricting by role.
- **Dashboards**:
  - Admin: metric cards, forms for creating users/stores, filterable tables driven by TanStack Query.
  - User: searchable store list, inline rating submission/modification.
  - Store Owner: per-store cards with average rating and detailed rating history.
- **UI/UX**: Shared dashboard layout, responsive cards/tables, consistent typography & spacing.

## Database Schema

Prisma models:

- `User`: `id`, `name`, `email`, `password`, `address`, `role (ADMIN|USER|STORE_OWNER)`, timestamps.
- `Store`: belongs to `ownerId` (User), unique email, has many `Rating`.
- `Rating`: `rating (Int 1-5)`, `userId`, `storeId`, timestamps; upserts on duplicate submissions.

All IDs use UUIDs, managed by Prisma.

## Development Tips

- Use `npx prisma studio` for quick DB inspection.
- Seed at least one ADMIN user manually (via SQL or Prisma) to access admin features.
- React Query keys already reflect filter state; invalidation is centralized where mutations succeed.
- Linting/testing is minimal; consider adding ESLint/Prettier for long-term maintenance.

## Future Enhancements

- Add refresh tokens & audit trails.
- Provide CSV export for admin listings.
- Extend frontend with dedicated user detail view (using `/admin/users/:id`).

This README should give you everything needed to run, develop, and evaluate the VishalMart solution. Happy building! 🎯

