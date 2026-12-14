# Architecture Documentation — ExpenseFlow

## 1. High-Level Request Flow

```mermaid
flowchart TD
    A["Browser (User UI)"] --> B["React / Vite Frontend (client/src/pages & components)"]
    B --> C["API Service Layer (client/src/services/api.js)"]
    C -->|"HTTP + JSON (/api/* via Vite proxy in dev)"| D["Express Routes (server/src/routes/)"]
    D -->|"JWT protect middleware"| E["Controllers & Validation (server/src/controllers/)"]
    E --> F["Mongoose Models & Aggregations (server/src/models/)"]
    F --> G["MongoDB Atlas (users, expenses, budgets)"]
```

---

## 2. Layer Responsibilities

- **React / Vite Frontend (`client/src/`)**:
  - `context/AuthContext.jsx`: Holds authenticated `user`, validates stored JWT on startup via `GET /api/auth/me`, and handles `register`, `login`, and `logout`.
  - `pages/`: `LoginPage`, `RegisterPage`, `DashboardPage`, `ExpensesPage`, `BudgetPage`.
  - `components/`: `Navbar`, `ExpenseForm`, `ExpenseList`.
  - `services/`: `api.js` (centralized `fetch` wrapper attaching `Authorization: Bearer <token>`), `authService.js`, `expenseService.js`, `budgetService.js`, `dashboardService.js`.
- **Express Application (`server/src/`)**:
  - `app.js`: Configures `cors`, `express.json()`, mounts `/api/health`, `/api/auth`, `/api/expenses`, `/api/budget`, `/api/dashboard`, and ends with `notFound` and `errorHandler`.
  - `middleware/authMiddleware.js`: `protect` verifies the Bearer JWT and attaches `req.user` from MongoDB.
  - `middleware/errorHandler.js`: Centralized JSON error responses including Mongoose `ValidationError` (`400`), duplicate key `11000` (`409`), and `CastError` (`400`).
  - `models/`: `User` (bcrypt password hashing + `select: false`), `Expense` (categories, `amount > 0`, `{ userId, date, createdAt }` index), `Budget` (unique `{ userId, month, year }` index).
  - `utils/dateRange.js`: Shared UTC month/year boundaries used consistently across `budgetController.js` and `dashboardController.js`.

---

## 3. Authentication Flow

1. User submits `POST /api/auth/register` or `POST /api/auth/login`.
2. `authController.js` validates inputs, hashes password on registration (`User` `pre('save')` with `bcrypt`) or compares hash on login (`bcrypt.compare`), and signs a JWT containing `{ userId }`.
3. Client stores the JWT in `localStorage` (`expenseflow_token`) and sends `Authorization: Bearer <token>` on subsequent requests.
4. On page load/refresh, `AuthContext` calls `GET /api/auth/me` before rendering protected routes; invalid tokens clear storage and redirect to `/login`.

---

## 4. Expense & Budget Ownership Model

- `createExpense` and `createBudget` assign `userId: req.user._id` exclusively from the verified JWT user—never from `req.body`.
- Every query in `expenseController.js`, `budgetController.js`, and `dashboardController.js` filters by `userId: req.user._id`:
  - Single-item operations use `{ _id: id, userId: req.user._id }`, returning `404` when an expense belongs to another user or does not exist.
  - Dashboard aggregations start with `{ $match: { userId: req.user._id } }` before `$facet`, `$group`, and `$sort`.
