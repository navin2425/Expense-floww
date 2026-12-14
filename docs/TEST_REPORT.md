# Phase 5 Test Report — ExpenseFlow

## 1. Test Objective
Validate the complete **ExpenseFlow** MERN application across authentication, expense CRUD, user ownership/authorization, monthly budget management, dashboard aggregations, live MongoDB Atlas integration, and React production bundling without introducing new features or unverified claims.

---

## 2. Environment
- **OS**: Windows
- **Runtime**: Node.js `v22.23.2`, npm `10.9.8`
- **Backend**: Express `4.21.2`, Mongoose `8.9.5` (port `5058` for isolated QA; port `5000` for live stack)
- **Frontend**: React `18.3.1`, Vite `6.1.0` (`6.4.6` installed) (port `5173`)
- **Databases**:
  - Isolated local MongoDB (`mongodb://localhost:27017/expenseflow_qa_phase5`) for repeatable destructive QA
  - Live MongoDB Atlas (`cluster0.smyezhg.mongodb.net`) for live Vite-proxy integration QA

---

## 3. Test Approach
1. **Isolated Backend API & Security Suite (`qa_phase5_backend.mjs`)**: Ran 31 automated assertions against `server/src/server.js` (`NODE_ENV=production`) covering validation, error contracts, password hashing in MongoDB, JWT auth, cross-user isolation, budget rules, and exact dashboard calculations.
2. **Live Stack Integration (`qa_phase5_live_proxy.mjs`)**: Ran 4 end-to-end checks through the Vite `/api` proxy (`http://localhost:5173/api`) → Express (`http://localhost:5000`) → MongoDB Atlas, followed by cleanup of temporary QA data.
3. **Frontend Production Build (`npm run build`)**: Compiled the production React bundle (`vite build`).
4. **Code Inspection**: Reviewed `AuthContext.jsx`, `App.jsx`, `Navbar.jsx`, forms, and page state handlers for route guards, logout behavior, and refresh persistence.
5. **Interactive Browser E2E Attempt**: Attempted via Chrome DevTools subagent (`http://localhost:5173`), which was **blocked** because Chrome remote debugging (`DevToolsActivePort`) was not enabled on the host.

---

## 4. Test Coverage Summary

| Area | Executed | Passed | Failed | Blocked / Not Run |
|------|----------|--------|--------|-------------------|
| Authentication | 9 | 9 | 0 | 0 |
| Expense CRUD & Filtering | 13 | 13 | 0 | 0 |
| User Ownership & Security | 4 | 4 | 0 | 0 |
| Monthly Budget | 3 grouped suites (10 scenarios) | 3 | 0 | 0 |
| Dashboard Calculations | 2 exact dataset suites | 2 | 0 | 0 |
| Live Vite Proxy → Atlas | 4 | 4 | 0 | 0 |
| Frontend Production Build | 1 | 1 | 0 | 0 |
| Interactive Chrome E2E | 1 | 0 | 0 | 1 |

---

## 5. Detailed Verification by Area

### Authentication Tests
- Verified new user registration (`201`), bcrypt password hash (`$2...`) stored in MongoDB, and absence of `password` in API responses.
- Verified duplicate email rejection (`409`), missing fields (`400`), invalid email (`400`), valid login (`200`), wrong password (`401`), non-existing email (`401`), unauthenticated rejection (`401`) on `/me`, `/expenses`, `/budget`, `/dashboard/summary`, and valid `/api/auth/me` (`200`).

### Expense Tests
- Verified valid creation (`201`), empty title (`400`), `0` / negative / `"abc"` / `null` amounts (`400`), missing category (`400`), invalid category (`400`), invalid date (`400`), newest-first ordering (`date: -1, createdAt: -1`), list & invalid ObjectId (`400`), single expense retrieval (`200`), title search (`?search=taxi`), category filter (`?category=Food`), edit (`200`), and delete (`200` + `404` on follow-up `GET`).

### Security / Ownership Tests
- Verified User A can read User A's expense (`200`), while User B receives `404` on `GET`, `PUT`, and `DELETE` against User A's expense ID, with User A's record remaining intact.

### Budget Tests
- Verified rejection (`400`) of `0`, negative, `"abc"`, empty string, and `null` budget values.
- Verified budget creation (`201`) scoped to authenticated user and current UTC month/year, user isolation (User B sees `null`), remaining budget calculation, 80%+ warning state (`88%` → `warning`), and exceeded state (`₹8,000` budget vs. `₹8,800` spent → `remaining: -800`, `status: "exceeded"`).

### Dashboard Exact Dataset Tests
Seeded expenses:
- `Groceries`: ₹1,500 (`Food`)
- `Bus`: ₹500 (`Transport`)
- `Course`: ₹2,000 (`Education`)
- `Headphones`: ₹3,000 (`Shopping`)
- `Restaurant`: ₹800 (`Food`)

Verified results:
- Total expenses: `5`, Total spending: `₹7,800`, Current month spending: `₹7,800`
- Category totals: `Shopping: 3000`, `Food: 2300`, `Education: 2000`, `Transport: 500`
- Highest category: `Shopping` (`₹3,000`)
- After ₹10,000 budget: `currentMonthBudget: 10000`, `remainingBudget: 2200`
- After adding `Food` ₹1,000: `totalSpending: 8800`, `currentMonthSpending: 8800`, `budgetUsagePercentage: 88`, `budgetStatus: "warning"`, current month in `/api/dashboard/monthly`: `8800`

### Live Integration & Frontend Build
- **Live Stack (`5173 → 5000 → Atlas`)**: Health (`200`, `database: "connected"`), registration (`201`), login (`200`), and ₹7,800 / ₹10,000 / ₹8,800 calculations all **PASSED**.
- **Frontend Build (`vite build`)**: **PASSED** (`54 modules transformed`, `1.25s`).

---

## 6. Regression & Defect Summary
- **Functional Defects Found**: None (`No functional defect was identified during this test execution.`).
- **Source Code Modifications During Phase 5**: None.
- **Regression**: All core flows (Auth, Expense CRUD, Budget, Dashboard, MongoDB connection) remained passing.

---

## 7. Limitations
- **Interactive Chrome Browser E2E (`FE-E2E`)**: **NOT RUN / BLOCKED** because Chrome DevTools remote debugging (`DevToolsActivePort`) was unavailable on the host. Live DOM rendering, browser console checks, interactive Logout click, and F5 browser refresh could not be executed via browser automation.
