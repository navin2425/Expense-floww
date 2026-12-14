# ExpenseFlow — Personal Expense & Budget Manager

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application for tracking personal expenses, managing monthly budgets, and viewing spending analytics.

---

## Problem Statement

Managing day-to-day personal finances without structured tracking makes it hard to see where money goes each month or notice when spending approaches a monthly limit. Users need a focused, secure web application where they can record expenses, filter transactions, set a monthly budget, and monitor spending progress in real time.

## Solution

**ExpenseFlow** provides a clean, authenticated personal expense and budget workspace backed by MongoDB Atlas and Express REST APIs:
- Individual user accounts secured with `bcrypt` password hashing and JWT authentication.
- Full CRUD expense tracking with search, category filtering, and newest-first ordering.
- Per-user monthly budget tracking with remaining balance calculation, 80% warning indicators, and over-budget alerts.
- Dashboard analytics powered by MongoDB aggregation pipelines, including predictive burn-rate and month-end spending projections.

---

## Key Features

- **User Authentication**: Registration, login, persistent session validation (`GET /api/auth/me`), protected client routes, and logout.
- **Expense Management**: Create, view, edit, and delete expenses across 8 supported categories (`Food`, `Transport`, `Shopping`, `Bills`, `Education`, `Entertainment`, `Health`, `Other`).
- **Search & Filtering**: Case-insensitive title search, category filtering, and optional date-range/limit query parameters.
- **Monthly Budget Management**: Set and update a monthly budget per user/month/year, track spent vs. remaining allowance, and surface `warning` (>= 80%) and `exceeded` (> 100%) states.
- **Dashboard Analytics**: Summary KPIs, highest spending category, current-month category breakdown (`conic-gradient` ring + bars), 6-month trend chart, recent expenses, and predictive daily burn-rate / month-end projection metrics.

---

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, React Router DOM 7, Vite 6, CSS3 |
| Backend | Node.js (v22.23.2), Express.js 4 |
| Database | MongoDB Atlas, Mongoose 8 |
| Security & Auth | JSON Web Tokens (`jsonwebtoken`), `bcrypt` (cost factor 10), `cors`, `dotenv` |

---

## Architecture Overview

ExpenseFlow follows a layered client-server architecture:

1. **React/Vite Client (`client/`)**: Renders pages, manages auth state in `AuthContext`, and sends JSON requests through a shared `apiRequest` service (`Authorization: Bearer <token>`).
2. **Vite Dev Proxy**: Proxies `/api/*` requests during local development (`localhost:5173`) to the Express backend (`localhost:5000`).
3. **Express API (`server/`)**: Applies CORS and JSON body parsing, enforces JWT verification via `protect` middleware, validates payloads in controllers, and delegates persistence/aggregations to Mongoose models.
4. **MongoDB Atlas**: Stores `users`, `expenses`, and `budgets` collections with schema validation and compound indexes.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full architecture diagram and request flows.

---

## Project Structure

```text
ExpenseFlow/
├── client/
│   ├── src/
│   │   ├── components/       # ExpenseForm, ExpenseList, Navbar
│   │   ├── context/          # AuthContext
│   │   ├── pages/            # DashboardPage, ExpensesPage, BudgetPage, LoginPage, RegisterPage
│   │   ├── services/         # api, authService, expenseService, budgetService, dashboardService
│   │   ├── utils/            # formatters (INR currency, UTC dates)
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/           # db.js (Mongoose connection + Windows SRV DNS fallback)
│   │   ├── controllers/      # authController, expenseController, budgetController, dashboardController
│   │   ├── middleware/       # authMiddleware (protect), errorHandler (notFound, errorHandler)
│   │   ├── models/           # User, Expense, Budget
│   │   ├── routes/           # healthRoutes, authRoutes, expenseRoutes, budgetRoutes, dashboardRoutes
│   │   ├── utils/            # dateRange.js (UTC month/year helpers)
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── ARCHITECTURE.md
│   ├── BUG_OBSERVATION_REGISTER.md
│   ├── CODE0_ACTIVITIES.md
│   ├── ENVIRONMENT_SETUP.md
│   ├── EVIDENCE_INDEX.md
│   ├── TEST_CASE_REGISTER.md
│   └── TEST_REPORT.md
├── screenshots/
├── .gitignore
├── package.json
├── README.md
└── SUBMISSION_README.md
```

---

## Authentication Approach

- **Registration (`POST /api/auth/register`)**: Validates `name`, `email`, and `password`, rejects duplicate emails (`409`), hashes the password via a Mongoose `pre('save')` hook using `bcrypt` (10 salt rounds), and returns a signed JWT alongside a safe user object.
- **Login (`POST /api/auth/login`)**: Verifies credentials via `bcrypt.compare`, returning a generic `401` on invalid email or password to avoid account enumeration.
- **Session Verification (`GET /api/auth/me`)**: Reads `Authorization: Bearer <token>`, verifies signature/expiration with `JWT_SECRET`, re-checks user existence in MongoDB, and attaches `req.user`.
- **Client Session**: Persists the JWT in `localStorage` (`expenseflow_token`), validates it on app mount via `/api/auth/me`, redirects unauthenticated visitors to `/login`, and clears the token on logout.

---

## Expense Management

- **Model**: `Expense` stores `userId`, `title`, `amount`, `category`, `date`, `description`, `createdAt`, and `updatedAt`.
- **Supported Categories**: `Food`, `Transport`, `Shopping`, `Bills`, `Education`, `Entertainment`, `Health`, `Other`.
- **Operations**: Add expense, view newest-first list (`date: -1, createdAt: -1`), search by title, filter by category, edit existing expenses, and delete with inline confirmation.

---

## Budget Management

- **Model**: `Budget` stores `userId`, `month` (1–12), `year`, `amount`, `createdAt`, and `updatedAt` with a unique compound index on `{ userId, month, year }`.
- **Capabilities**: View current month spending vs. budget, create a monthly budget if none exists (`POST /api/budget`), update the current month's budget (`PUT /api/budget`), and display warning (>= 80% used) or exceeded (> 100% used) banners.

---

## Dashboard Analytics

- **Server-Side Aggregations**: Uses MongoDB `$match`, `$facet`, `$group`, and `$sort` pipelines scoped to `req.user._id` so calculations happen in the database rather than loading all records into JavaScript.
- **Metrics Shown**: Total expense count, all-time total spending, current month spending, monthly budget, remaining budget, highest spending category, category distribution (`conic-gradient` ring + horizontal bars), 6-month trend bars, recent 5 expenses, and client-side predictive velocity metrics (daily burn rate, projected month-end spend, safe daily allowance, and month-over-month delta).

---

## Validation and Error Handling

- **Backend Validation**: Validates string types, lengths, email format, positive finite numbers (`amount > 0`), supported categories, valid dates, and valid MongoDB ObjectIds (`mongoose.isValidObjectId`).
- **Centralized Error Handling**: `notFound` (`404`) and `errorHandler` in `server/src/middleware/errorHandler.js` map Mongoose `ValidationError` (`400`), duplicate key `11000` (`409`), `CastError` (`400`), and controller errors into consistent `{ message }` JSON responses (hiding stack traces outside `development`).
- **Frontend Validation & Feedback**: Forms validate inputs before submission and display loading indicators, empty states, API error alerts, and success banners.

---

## Security and Authorization

- Passwords are never returned by API endpoints (`select: false`, `toJSON` transform, and explicit `formatUser` allowlist).
- Every protected route uses `protect` middleware (`401` on missing/invalid/expired tokens).
- Every expense and budget query is scoped by `req.user._id` (`{ _id: id, userId: req.user._id }`), preventing cross-user read, update, or delete access (`404` returned if another user's expense ID is requested).

---

## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | API and MongoDB connection status |
| `POST` | `/api/auth/register` | Public | Register user and issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/api/auth/me` | Bearer | Get authenticated user profile |
| `GET` | `/api/expenses` | Bearer | List user expenses (`category`, `search`, `startDate`, `endDate`, `limit`) |
| `POST` | `/api/expenses` | Bearer | Create a new expense |
| `GET` | `/api/expenses/:id` | Bearer | Get a single owned expense |
| `PUT` | `/api/expenses/:id` | Bearer | Update an owned expense |
| `DELETE` | `/api/expenses/:id` | Bearer | Delete an owned expense |
| `GET` | `/api/budget` | Bearer | Get current month's budget and spending status |
| `POST` | `/api/budget` | Bearer | Create current month's budget |
| `PUT` | `/api/budget` | Bearer | Update current month's budget |
| `GET` | `/api/dashboard/summary` | Bearer | Aggregated KPI summary and budget status |
| `GET` | `/api/dashboard/categories` | Bearer | Current-month spending totals by category |
| `GET` | `/api/dashboard/monthly` | Bearer | Recent 6 months spending totals |

---

## Environment Variables

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Runtime mode | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://<user>:<password>@<cluster>/<db>` |
| `JWT_SECRET` | Secret key for signing JWTs | `<strong-random-secret>` |
| `JWT_EXPIRES_IN` | Token expiration window | `7d` |
| `CLIENT_URL` | Allowed CORS frontend origin | `http://localhost:5173` |

### Frontend (`client/.env`, optional)

Copy `client/.env.example` to `client/.env` if overriding the Vite `/api` proxy:

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | API base URL | `http://localhost:5000/api` |

---

## Installation

From the `ExpenseFlow/` root directory:

```powershell
npm --prefix server install
npm --prefix client install
```

## Running Backend

From `ExpenseFlow/`:

```powershell
# Development (watch mode)
npm run dev:server

# Production start
npm run start:server
```

## Running Frontend

From `ExpenseFlow/`:

```powershell
# Development server (http://localhost:5173)
npm run dev:client

# Production build
npm run build:client
```

---

## MongoDB Setup

1. Create a MongoDB Atlas cluster (or run MongoDB locally on port `27017`).
2. Create a database user with read/write access and whitelist your IP address in Atlas **Network Access**.
3. Set `MONGO_URI` in `server/.env`.
4. Note: `server/src/config/db.js` includes a Windows loopback-DNS check for `mongodb+srv://` URIs so SRV resolution works cleanly when Node's local DNS resolver defaults to `127.0.0.1`.

---

## Testing

No test runner package (`jest`/`vitest`) is installed in `package.json`; Phase 5 verification was executed using:
- Automated Node API integration scripts against an isolated local MongoDB database (`expenseflow_qa_phase5`).
- Live end-to-end HTTP checks through the Vite `/api` proxy (`localhost:5173`) against Express (`localhost:5000`) and MongoDB Atlas.
- Production React bundling via `npm run build:client` (`vite build`).

---

## QA Results

- **Backend Isolated QA Suite**: **31 / 31 tests PASSED** (Authentication, Expense CRUD, User Ownership/Security, Budget, Dashboard Aggregations).
- **Live Stack Integration (Vite → Express → Atlas)**: **4 / 4 tests PASSED** (`/api/health`, register, login, and ₹7,800 / ₹10,000 / ₹8,800 dashboard & budget calculations).
- **Frontend Production Build**: **PASSED** (`54 modules transformed`, `1.25s`).
- **Interactive Chrome Browser E2E**: **NOT RUN / BLOCKED** (Chrome DevTools remote debugging `DevToolsActivePort` was not enabled on the host).
- **Functional Defects Identified**: None.

Full details are documented in [docs/TEST_REPORT.md](docs/TEST_REPORT.md), [docs/TEST_CASE_REGISTER.md](docs/TEST_CASE_REGISTER.md), and [docs/BUG_OBSERVATION_REGISTER.md](docs/BUG_OBSERVATION_REGISTER.md).

---

## Screenshots

Key presentation screenshots verifying the live application and MongoDB Atlas persistence (full inventory in [docs/EVIDENCE_INDEX.md](docs/EVIDENCE_INDEX.md)):

### 1. Login & Live API/DB Health Status
![ExpenseFlow Login](screenshots/01-login.png)

### 2. Expense Management (Add Expense, Search/Category Filter & List)
![ExpenseFlow Expense Management](screenshots/03-expense-list.png)

### 3. Monthly Budget Tracking
![ExpenseFlow Monthly Budget](screenshots/04-budget.png)

### 4. MongoDB Atlas — Users (`bcrypt` Hashed Passwords)
![MongoDB Atlas Users](screenshots/05-atlas-users-bcrypt.png)

### 5. MongoDB Atlas — Expenses (`userId`-Scoped Persistence)
![MongoDB Atlas Expenses](screenshots/06-atlas-expenses.png)

*(Note: Screenshots in `01`, `03`, and `04` capture the core MVP UI prior to the final dark-glass CSS refresh; updated futuristic Dashboard screenshots are marked `"Screenshot to be added"` in the Evidence Index.)*

---

## Code0-Assisted Development

CodeZero (Code0) was used for four architecture, security, and implementation reviews across Phases 1–4 (full details in [docs/CODE0_ACTIVITIES.md](docs/CODE0_ACTIVITIES.md)):

### 1. Code0 Activity 1 — Architecture Review (MVP Scope)
![Code0 Architecture Review](screenshots/07-code0-architecture.png)

### 2. Code0 Activity 2 — Authentication & Security Review
![Code0 Auth Review](screenshots/08-code0-auth-review.png)

### 3. Code0 Activity 3 — Expense Management Review
![Code0 Expense Review](screenshots/09-code0-expense-review.png)

### 4. Code0 Activity 4 — Dashboard & Budget Review
![Code0 Dashboard and Budget Review](screenshots/10-code0-dashboard-review.png)

Code0 usage limit was reached before the final Phase 5 review could be performed. Phase 5 QA was therefore completed using independent test execution and Antigravity-assisted test automation/review. See [docs/CODE0_ACTIVITIES.md](docs/CODE0_ACTIVITIES.md).

---

## Known Limitations

1. **Interactive Chrome E2E Blocked**: Automated Chrome UI click-through could not run because `DevToolsActivePort` was unavailable on the host.
2. **UTC Month Boundaries**: Monthly budget and dashboard aggregations use UTC month/year intervals (`Date.UTC`), matching HTML `<input type="date">` UTC parsing; around midnight UTC at month boundaries, local timezone display and UTC month cutoffs can differ.
3. **Atlas IP Whitelist**: `0.0.0.0/0` was enabled during assessment testing because of rotating proxy/WARP egress IPs and should be restricted to trusted IPs after evaluation.
4. **MVP Scope Trade-offs**: JWTs are stored in `localStorage` without server-side token revocation or login rate limiting, and `expenses` list queries are not paginated yet.

---

## Future Improvements

- Add server-side pagination for expenses and CSV export.
- Move JWT transport to `HttpOnly; Secure; SameSite` cookies with CSRF protection and add `express-rate-limit` on auth endpoints.
- Add automated unit/E2E tests (Vitest / Playwright) and CI checks.
- Allow user-selectable currency and timezone-aware monthly boundaries.

---

## Author / Developer

- **Developer**: Navin J
- **GitHub Repository**: https://github.com/navin2425/Expense-floww.git
