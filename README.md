# Folio Books — Production MERN Stack Book Store

**Live Demo:** https://folio-books-mern-ed1i.onrender.com *(free Render tier may take ~30–50s to wake on first request)*  
**API Health:** https://folio-books-mern-ed1i.onrender.com/api/health  
**GitHub Repository:** https://github.com/kmallika-BMC/folio-books-mern

A full-stack, production-grade online bookstore built with **MongoDB, Express.js, React 18, and Node.js**, evolved from a basic 3-field CRUD tutorial project (`Book-Store-MERN-Stack-main.zip`) into a complete e-commerce and inventory management platform.

---

## 1. Project Introduction

**Folio Books** is an independent online bookstore platform supporting both **customers** (browsing, searching, reviewing, wishlisting, shopping bag, checkout, and order tracking) and **administrators** (live analytics dashboard, full book inventory CRUD, and order fulfillment workflows).

---

## 2. Problem Statement

The original starter codebase only supported basic unauthenticated Create/Read/Update/Delete operations with three fields (`title`, `author`, `publishYear`), hardcoded database credentials in source code, hardcoded `localhost:5555` API URLs, no input validation, no error handling middleware, and no customer shopping workflow.

Folio Books addresses these gaps with a secure, modular MERN architecture featuring environment-driven configuration, role-based access control (RBAC), schema validation, centralized error handling, automated integration testing, and a polished responsive UI.

---

## 3. Features

### Customer Storefront
- **Editorial Catalog**: Featured Staff Picks hero, debounced search across title, author, genre, and ISBN, genre chips with live counts, **min/max price range filter**, in-stock filter, multi-field sorting, and server-backed pagination.
- **Dual View Modes**: Switch seamlessly between jacket-cover **Card View** and compact **Table View**.
- **Rich Book Detail Pages**: Generated hardcover jacket artwork (with external URL fallback so images never break), edition metadata, stock alerts, quick-preview modal (`Esc` to close), **reader ratings & reviews** (create/update/delete), and a **"Readers Also Liked"** related books shelf.
- **Shopping Bag & Checkout**: Persistent cart (`localStorage`), free-shipping progress bar (`$45` threshold), quantity/stock limits, shipping form, payment method selection (simulated card / COD), and **server-verified pricing with atomic stock decrement**.
- **User Accounts**: Registration, sign-in, JWT via `httpOnly` cookie and `Authorization: Bearer` header, saved wishlist, order history with **self-service cancellation** (while `pending` or `processing`), and profile/default address management.

### Admin Console
- **KPI Analytics Dashboard**: Total revenue, average order value, active orders, catalog count, inventory valuation, low/out-of-stock alerts, top genre distribution, **monthly sales revenue bar chart**, **best-selling books leaderboard** (MongoDB aggregation pipelines), and recent orders.
- **Inventory Management**: Searchable book table, create/edit form with live cover preview, accent color swatches, ISBN, pricing, stock, featured flag, and delete with automatic review cleanup.
- **Order Operations**: Status workflow (`pending` → `processing` → `shipped` → `delivered` / `cancelled`) with automatic stock restocking and refund status update on cancellation.

### Security & Production Readiness
- `helmet` security headers & Content Security Policy (production)
- Allowlisted CORS with credentials
- `express-rate-limit` (global API limiter + stricter auth limiter)
- `bcryptjs` password hashing (12 salt rounds) & `select: false` password field
- `zod` v4 request validation & Mongoose ObjectId validation
- Centralized error handler (`CastError`, `ValidationError`, duplicate key `11000`, JWT errors)
- `compression`, `morgan` logging, `/api/health` readiness endpoint, and graceful shutdown (`SIGINT`/`SIGTERM`)
- **0 production dependency vulnerabilities** (`npm audit --omit=dev` clean on both backend and frontend)

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, React Router DOM 7, Tailwind CSS 3, Axios, Notistack, React Icons |
| **Backend** | Node.js (ESM), Express 4, Mongoose 9, Zod 4, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Express Rate Limit, Morgan, Compression, Cookie Parser |
| **Database** | MongoDB (Atlas or local MongoDB; optional `mongodb-memory-server` for zero-setup dev/tests) |
| **Testing & Tooling** | Node.js built-in test runner (`node:test`), Supertest, Postman collection (`docs/Folio-Books.postman_collection.json`) |
| **Deployment** | Docker (multi-stage builds), Nginx reverse proxy, Docker Compose, single-service Express SPA serving |

---

## 5. Architecture Diagram

```mermaid
flowchart LR
    U[Browser / Client] -->|HTTP / HTTPS| FE[React 18 + Vite SPA<br/>Tailwind CSS]
    FE -->|REST JSON + JWT<br/>/api/*| API[Express.js API Server<br/>Helmet · CORS · Rate Limit]
    API --> MW[Middleware Layer<br/>Auth · RBAC · Zod Validation · Error Handler]
    MW --> RT[Route Handlers<br/>auth · books · orders · admin]
    RT --> DB[(MongoDB via Mongoose 9<br/>Book · User · Review · Order)]
```

---

## 6. Folder Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/          # Env validation (env.js) & MongoDB connection (db.js)
│   │   ├── middleware/      # JWT auth/RBAC, Zod validation, centralized error handler
│   │   ├── models/          # Book, User, Review, Order Mongoose schemas & indexes
│   │   ├── routes/          # authRoutes, bookRoutes, orderRoutes, adminRoutes
│   │   ├── scripts/         # seedData.js (18 books, users, reviews, orders) & CLI seed.js
│   │   ├── validators/      # Zod v4 request validation schemas
│   │   ├── utils/           # AppError & asyncHandler helpers
│   │   ├── app.js           # Express app + production static SPA serving
│   │   └── server.js        # Entrypoint & graceful shutdown
│   ├── tests/
│   │   └── api.test.js      # 17 integration tests (node:test + supertest)
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, BookCover, BookCard, BooksTable, BookModal, etc.
│   │   ├── context/         # AuthContext & CartContext
│   │   ├── pages/           # Home, BookDetails, Cart, Checkout, Orders, Wishlist, Profile, Auth, AdminDashboard, BookForm
│   │   ├── services/        # Axios instance with interceptors & typed endpoint helpers
│   │   └── utils/           # Currency/date formatting & constants
│   ├── .env.example
│   ├── Dockerfile
│   └── nginx.conf
├── docs/
│   ├── Folio-Books.postman_collection.json
│   ├── CODE0_LOG_TEMPLATE.md
│   └── screenshots/
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 7. Installation Instructions

**Prerequisites:** Node.js `>= 18`, npm, and either a **MongoDB Atlas** URI, a **local MongoDB** server, or Docker. (An in-memory demo mode is also supported for quick evaluation.)

```bash
git clone https://github.com/kmallika-BMC/folio-books-mern.git
cd folio-books-mern

# Install dependencies for both backend and frontend
npm run install:all
```

---

## 8. Environment Variable Configuration

Copy the example files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### `backend/.env`

| Variable | Description | Example |
| :--- | :--- | :--- |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `development` |
| `PORT` | Backend server port | `5555` |
| `MONGODB_URI` | MongoDB Atlas or local connection string | `mongodb://127.0.0.1:27017/folio-bookstore` |
| `USE_IN_MEMORY_DB` | Set `false` for persistent MongoDB; `true` for ephemeral dev/demo mode | `false` |
| `JWT_SECRET` | Strong random secret (required in production) | `<64-char random string>` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Comma-separated allowed CORS origins | `http://localhost:5173` |
| `COOKIE_SECURE` | Set `true` behind HTTPS in production | `false` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | `900000` |
| `RATE_LIMIT_MAX` | Max API requests per window per IP | `300` |

### `frontend/.env`

| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL for API requests | `/api` |

> Never commit `.env` files. They are excluded via `.gitignore`.

---

## 9. How to Run Frontend and Backend

### Option A — Development Mode (Hot Reload)
```bash
# Seed database (required once when USE_IN_MEMORY_DB=false)
npm run seed

# Terminal 1: Start Express API (http://localhost:5555)
npm run dev:backend

# Terminal 2: Start Vite dev server (http://localhost:5173, proxies /api -> :5555)
npm run dev:frontend
```

### Option B — Single-Server Production Mode
```bash
npm run build   # Builds React app to frontend/dist
npm start       # Serves API + built React SPA on http://localhost:5555
```

### Option C — Docker Compose (MongoDB + Backend + Frontend)
```bash
JWT_SECRET="replace-with-strong-random-secret" docker compose up --build -d
```
- Frontend (Nginx): `http://localhost:8080`
- Backend API: `http://localhost:5555/api/health`
- MongoDB: `mongodb://localhost:27017/folio-bookstore`

### Seeded Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@foliobooks.com` | `Password123` |
| **Customer** | `reader@foliobooks.com` | `Password123` |

---

## 10. Screenshots

### Storefront Hero & Featured Picks
![Storefront Hero and Staff Picks](docs/screenshots/home-hero.jpg)

### Catalog Card Grid & Stock Badges
![Catalog Card Grid](docs/screenshots/home-cards.jpg)

### Ratings, Featured Picks & Pagination
![Catalog Pagination and Ratings](docs/screenshots/home-catalog-pagination.jpg)

### Book Details Page
![Book Details Page](docs/screenshots/book-details.jpg)

### Edition Metadata & Reader Reviews
![Book Metadata and Reviews](docs/screenshots/book-metadata-reviews.jpg)

### Shopping Bag & Free-Shipping Progress
![Shopping Bag](docs/screenshots/cart.jpg)

### MongoDB Atlas Cluster
![MongoDB Atlas Cluster](docs/screenshots/mongodb-atlas.jpg)

### Code0 (CodeZero) Extension in VS Code
![Code0 VS Code Extension](docs/screenshots/code0-vscode.png)

> **Optional additional screenshots to drop into `docs/screenshots/`:** `admin-dashboard.png` (`/admin`), `home-table.png` (Table view toggle), and `postman-tests.png`.

---

## 11. API Documentation

Base URL: `http://localhost:5555/api`

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Liveness & MongoDB connection status |
| `POST` | `/auth/register` | Public | Register a new customer account |
| `POST` | `/auth/login` | Public | Sign in and receive JWT (cookie + JSON token) |
| `POST` | `/auth/logout` | Public | Clear auth cookie |
| `GET` | `/auth/me` | User | Get authenticated user profile |
| `PUT` | `/auth/profile` | User | Update name, phone, and default address |
| `GET` | `/auth/wishlist` | User | Retrieve populated wishlist books |
| `POST` | `/auth/wishlist/:bookId` | User | Atomically toggle a book in wishlist (`$addToSet` / `$pull`) |
| `DELETE` | `/auth/wishlist/:bookId` | User | Remove a specific book from wishlist |
| `GET` | `/books` | Public | List books (`q`, `genre`, `featured`, `inStock`, `minPrice`, `maxPrice`, `year`, `sort`, `page`, `limit`) |
| `GET` | `/books/genres` | Public | List genres with book counts |
| `GET` | `/books/:id` | Public | Get book details and reader reviews |
| `POST` | `/books` | Admin | Create a new book (Zod validated) |
| `PUT` | `/books/:id` | Admin | Update book details |
| `DELETE` | `/books/:id` | Admin | Delete a book and its reviews |
| `POST` | `/books/:id/reviews` | User | Create or update own review (recalculates rating) |
| `DELETE` | `/books/:id/reviews/:reviewId` | Owner / Admin | Delete a review (recalculates rating) |
| `POST` | `/orders` | User | Place order (server-computed totals & atomic stock decrement) |
| `GET` | `/orders/my` | User | List current user's order history |
| `PATCH` | `/orders/:id/cancel` | Owner | Cancel own order while `pending`/`processing` (restocks atomically & marks refunded) |
| `GET` | `/orders/:id` | Owner / Admin | Get single order details |
| `GET` | `/orders` | Admin | List all orders (optional `?status=` filter) |
| `PATCH` | `/orders/:id/status` | Admin | Update status (auto-restocks & refunds on `cancelled`) |
| `GET` | `/admin/dashboard` | Admin | Aggregate revenue, order, stock, genre, `bestSellingBooks`, and `monthlySales` KPIs |

---

## 12. Testing Details

### Automated Integration Tests (`node:test` + `supertest`)
Run with:
```bash
npm test
```

Latest verified run: **19/19 tests passing across 4 suites** (~4.5s, 0 warnings):
- **Health & Error Handling** (3 tests): `/api/health`, unknown route `404`, malformed ObjectId `400`
- **Authentication & RBAC** (6 tests): Register `201`, duplicate email `409`, wrong password `401`, `/auth/me`, customer blocked from admin `403`, admin dashboard metrics + `bestSellingBooks` / `monthlySales` aggregations `200`
- **Books CRUD, Search, Filter & Reviews** (8 tests): Pagination, search, genre filter & sort, invalid query param validation (`minPrice > maxPrice`, invalid `sort`) `400` + empty result `200`, RBAC `403`, validation `400`, full create → update → review rating calc → delete cycle, wishlist toggle & `DELETE` without duplicates
- **Orders & Stock Integrity** (2 tests): Server-side subtotal/tax/shipping calculation, atomic stock decrement on checkout, admin cancel restock/refund, customer self-cancel while `processing`, and `409` block on duplicate cancel or `shipped` orders

### Postman API Testing
Import [`docs/Folio-Books.postman_collection.json`](docs/Folio-Books.postman_collection.json) into Postman. The login and create requests automatically save `adminToken`, `userToken`, `bookId`, `createdBookId`, and `orderId` into collection variables, and include test assertions for status codes and security checks (`400`, `403`, `404`).

### Production Security Audit
- `npm --prefix backend audit --omit=dev`: **0 vulnerabilities** (`mongoose@9`, `zod@4`)
- `npm --prefix frontend audit --omit=dev`: **0 vulnerabilities** (`react-router-dom@7`)

---

## 13. Code0 AI Development Experience

> Fill this section using [`docs/CODE0_LOG_TEMPLATE.md`](docs/CODE0_LOG_TEMPLATE.md) after completing your genuine Code0 VS Code extension sessions (do **not** submit placeholders).

| # | Activity | Problem / Goal | Code0 Prompt & Key Suggestions | Independent Verification & Result |
| :- | :--- | :--- | :--- | :--- |
| 1 | Architecture understanding | Trace request lifecycle across MERN layers | `[Fill after Code0 session]` | `[Fill after verification]` |
| 2 | React component review | Improve catalog UX / accessibility | `[Fill after Code0 session]` | `[Fill after verification]` |
| 3 | Express API review | Review search/pagination or stock rollback | `[Fill after Code0 session]` | `[Fill after verification]` |
| 4 | MongoDB integration | Verify Mongoose 9 schema & persistence | `[Fill after Code0 session]` | `[Fill after verification]` |
| 5 | Validation & error handling | Audit Zod schemas & error responses | `[Fill after Code0 session]` | `[Fill after verification]` |

---

## 14. Known Limitations

- **Simulated payments**: Checkout records `card` payments as `paid` immediately without integrating a real gateway (e.g., Stripe/Razorpay).
- **Ephemeral demo database**: When `USE_IN_MEMORY_DB=true`, data resets whenever the server restarts. Set `USE_IN_MEMORY_DB=false` with a persistent MongoDB Atlas or local URI for real persistence.
- **No email verification / password reset**: Account registration activates immediately without SMTP email flows.
- **External cover uploads**: Book covers accept image URLs (with automatic SVG/CSS jacket fallback) rather than direct file uploads to S3/Cloudinary.
- **Cart storage**: The shopping bag is persisted in browser `localStorage` rather than synced server-side across devices.
- **Automated frontend tests**: Backend integration tests are comprehensive; frontend E2E tests (e.g., Playwright/Cypress) are not yet included.
