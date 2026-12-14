# ExpenseFlow — Submission Overview

## Project Name
**ExpenseFlow — Personal Expense & Budget Manager**

## Purpose
Built as a focused MERN stack MVP for a Software Developer Intern assessment, enabling users to register/log in securely, track personal expenses, set a monthly budget, and monitor spending analytics against MongoDB Atlas.

## Technology Stack
- **Frontend**: React 18, React Router DOM 7, Vite 6, CSS3
- **Backend**: Node.js (v22.23.2), Express.js 4
- **Database**: MongoDB Atlas, Mongoose 8
- **Auth & Security**: JWT (`jsonwebtoken`), `bcrypt`

## Main Features
1. **Authentication**: Register, login, JWT Bearer protection, `/api/auth/me` session verification, logout.
2. **Expense Management**: Create, read, edit, delete (with inline confirmation), search by title, filter by category, newest-first ordering.
3. **Monthly Budget**: Create/update current month's budget (unique per user/month/year), remaining balance, 80% warning, and budget-exceeded indicators.
4. **Dashboard Analytics**: MongoDB aggregation summary, category distribution ring/bars, 6-month trend bars, recent expenses, and predictive burn-rate projections.

## How to Run
From `ExpenseFlow/`:
1. Configure `server/.env` from `server/.env.example` (`MONGO_URI`, `JWT_SECRET`, `PORT=5000`, `CLIENT_URL=http://localhost:5173`).
2. Install dependencies:
   ```powershell
   npm --prefix server install
   npm --prefix client install
   ```
3. Start backend & frontend in separate terminals:
   ```powershell
   npm run dev:server
   npm run dev:client
   ```
4. Open `http://localhost:5173`.

## QA Summary
- **Backend Isolated QA**: `31 / 31` tests **PASSED**
- **Live Stack Integration (Vite → Express → Atlas)**: `4 / 4` checks **PASSED**
- **Frontend Production Build (`vite build`)**: **PASSED** (`54 modules transformed`, `1.25s`)
- **Functional Defects**: None identified
- **Interactive Chrome Browser E2E**: **NOT RUN / BLOCKED** (`DevToolsActivePort` not enabled on host)

## Code0 Activities
Four CodeZero (Code0) reviews were completed during development (`docs/CODE0_ACTIVITIES.md`):
1. Architecture Review
2. Authentication & Security Review
3. Expense Management Review
4. Dashboard & Budget Review

*(Code0 usage limit was reached before Phase 5; Phase 5 QA was performed via independent test execution and Antigravity-assisted test automation/review.)*

## Evidence Included
- Documentation suite in `docs/` (`ARCHITECTURE.md`, `CODE0_ACTIVITIES.md`, `TEST_REPORT.md`, `TEST_CASE_REGISTER.md`, `BUG_OBSERVATION_REGISTER.md`, `ENVIRONMENT_SETUP.md`, `EVIDENCE_INDEX.md`).
- 10 verified screenshots in `screenshots/` covering Login, Add Expense, Expense List, Budget UI, MongoDB Atlas collections, and all 4 Code0 review sessions.

## Known Limitations
- Interactive Chrome browser E2E was blocked by missing `DevToolsActivePort` and remains to be run manually/with Chrome debugging enabled.
- Monthly calculations use UTC month boundaries (`Date.UTC`).
- Atlas Network Access currently allows `0.0.0.0/0` for assessment convenience and should be restricted afterward.

## GitHub Repository
https://github.com/navin2425/Expense-floww.git
