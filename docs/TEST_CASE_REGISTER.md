# Test Case Register — ExpenseFlow (Phase 5)

| ID | Area | Test Case | Expected Result | Actual Result | Status |
|----|------|-----------|-----------------|---------------|--------|
| AUTH-01 | Authentication | Register new valid user | `201`, JWT returned, bcrypt hash in DB, password omitted | `201`, `$2...` hash in DB, safe user returned | PASS |
| AUTH-02 | Authentication | Register using existing email (case-insensitive) | `409` duplicate email rejected | `409` returned | PASS |
| AUTH-03 | Authentication | Register with missing required fields | `400` validation error | `400` returned | PASS |
| AUTH-04 | Authentication | Register with invalid email format | `400` validation error | `400` returned | PASS |
| AUTH-05 | Authentication | Login with valid credentials | `200`, JWT + safe user returned | `200`, token + safe user returned | PASS |
| AUTH-06 | Authentication | Login with incorrect password | `401` unauthorized | `401` returned | PASS |
| AUTH-07 | Authentication | Login with non-existing email | `401` unauthorized | `401` returned | PASS |
| AUTH-08 | Authentication | Access `/me`, `/expenses`, `/budget`, `/dashboard/summary` without token | `401` on all protected endpoints | `401` on all 4 endpoints | PASS |
| AUTH-09 | Authentication | Logout clears token and redirects to `/login` | Token cleared, state reset, redirect to `/login` | Verified via `AuthContext.jsx` / `App.jsx` code review; live browser click not run | NOT RUN / BLOCKED (Browser) |
| AUTH-10 | Authentication | Verify `GET /api/auth/me` with valid token | `200`, safe user without password | `200`, safe user returned | PASS |
| EXP-01 | Expense CRUD | Create valid expense | `201`, saved in MongoDB | `201`, expense created | PASS |
| EXP-02 | Expense CRUD | Create expense with empty/whitespace title | `400` validation error | `400` returned | PASS |
| EXP-03 | Expense CRUD | Create expense with `0`, negative, `"abc"`, `null` amount | `400` validation error | `400` on all invalid amounts | PASS |
| EXP-04 | Expense CRUD | Create expense without category | `400` validation error | `400` returned | PASS |
| EXP-05 | Expense CRUD | Create expense with unsupported category | `400` validation error | `400` returned | PASS |
| EXP-06 | Expense CRUD | Create expense with invalid date (`not-a-date`) | `400` validation error | `400` returned | PASS |
| EXP-07 | Expense CRUD | Retrieve expenses & invalid ObjectId handling | `200` list; `400` on invalid ID | `200` list; `400` on invalid ID | PASS |
| EXP-08 | Expense CRUD | Retrieve single expense by ID | `200` with expense object | `200` returned | PASS |
| EXP-09 | Expense CRUD | Edit existing expense | `200`, updated fields persisted | `200`, updated title & amount persisted | PASS |
| EXP-10 | Expense CRUD | Delete expense and confirm removal | `200`, follow-up `GET` returns `404` | `200`, follow-up `GET` returned `404` | PASS |
| EXP-11 | Expense CRUD | Search expenses by title (`?search=taxi`) | Matching expense returned | 1 matching expense returned | PASS |
| EXP-12 | Expense CRUD | Filter expenses by category (`?category=Food`) | Only matching category returned | 1 `Food` expense returned | PASS |
| EXP-13 | Expense CRUD | Verify newest expenses appear first | Sorted newest-first (`date: -1, createdAt: -1`) | Newer expense at index `0` | PASS |
| SEC-01 | Security | User A accesses User A's expense | `200` allowed | `200` returned | PASS |
| SEC-02 | Security | User B attempts to read User A's expense | `404` denied | `404` returned | PASS |
| SEC-03 | Security | User B attempts to edit User A's expense | `404` denied, data unchanged | `404`, User A's expense unchanged | PASS |
| SEC-04 | Security | User B attempts to delete User A's expense | `404` denied, record preserved | `404`, User A's expense preserved | PASS |
| BUD-01 | Budget | Create valid ₹10,000 monthly budget | `201`, current UTC month/year, remaining ₹2,200 | `201`, month/year matched, remaining `2200` | PASS |
| BUD-02 | Budget | Update budget to ₹8,000 (exceeded vs. ₹8,800 spent) | `200`, `remaining: -800`, `status: "exceeded"` | `200`, `remaining: -800`, `status: "exceeded"` | PASS |
| BUD-03 | Budget | Reject `0`, negative, `"abc"`, `""`, `null` budget amounts | `400` validation error | `400` on all invalid amounts | PASS |
| BUD-04 | Budget | Verify budget user isolation (User B has none) | `200` with `budget: null` for User B | User B received `budget: null` | PASS |
| BUD-05 | Budget | Verify 80%+ near-limit warning (88% usage) | `budgetUsagePercentage: 88`, `status: "warning"` | `88%` and `status: "warning"` | PASS |
| DASH-01 | Dashboard | Verify ₹7,800 dataset totals & category breakdown | Total `5` / `₹7,800`, `Shopping: 3000`, `Food: 2300`, `Education: 2000`, `Transport: 500` | Exact match on `/summary` & `/categories` | PASS |
| DASH-02 | Dashboard | Add `Food` ₹1,000 & check monthly aggregation | Total `₹8,800`, usage `88%`, `warning`, `/monthly` = `8800` | Exact match on `/summary` & `/monthly` | PASS |
| LIVE-01 | Live Stack | `GET /api/health` via Vite proxy (`5173 → 5000 → Atlas`) | `200`, `status: "ok"`, `database: "connected"` | `200`, `database: "connected"` | PASS |
| LIVE-02 | Live Stack | Live registration via Vite proxy to Atlas | `201`, user created & token issued | `201` succeeded | PASS |
| LIVE-03 | Live Stack | Live login via Vite proxy to Atlas | `200`, token issued | `200` succeeded | PASS |
| LIVE-04 | Live Stack | Live ₹7,800 / ₹10,000 / ₹8,800 Dashboard & Budget flow | Exact totals & warning state from Atlas | Exact match verified | PASS |
| FE-BUILD | Frontend | Vite production build (`npm run build`) | Clean production bundle, zero errors | `54 modules transformed`, built in `1.25s` | PASS |
| FE-E2E | Frontend | Interactive Chrome browser E2E (UI flows, F5 refresh, console errors) | All UI flows verified in live Chrome | Blocked — `DevToolsActivePort` not enabled on host | NOT RUN / BLOCKED |
