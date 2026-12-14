# Evidence Index — ExpenseFlow

This index maps verified evidence files in [`screenshots/`](../screenshots/) and notes items that have not been captured yet.

| Evidence ID | Category | File / Status | Description | What It Proves | Related Feature / Test |
|-------------|----------|---------------|-------------|----------------|------------------------|
| EV-01 | Environment | Screenshot to be added | Terminal output showing Node.js, npm, and project setup | Runtime versions and local setup | Phase 1 Setup |
| EV-02 | Project Setup | Screenshot to be added | VS Code project folder structure and `/api/health` response | Clean MERN folder separation and health check | Phase 1 Setup |
| EV-03 | Authentication | Screenshot to be added | Registration page creating a new user account | User registration flow and validation | AUTH-01 |
| EV-04 | Authentication | [`screenshots/01-login.png`](../screenshots/01-login.png) | Login page with `API: ok (DB: connected)` badge | Login form UI and live backend/Atlas health status | AUTH-05 |
| EV-05 | Expenses | [`screenshots/02-add-expense.png`](../screenshots/02-add-expense.png) | Add Expense form (`bike`, `20000`, `Transport`) and empty list state | Expense creation form, categories, and empty state | EXP-01 |
| EV-06 | Expenses | [`screenshots/03-expense-list.png`](../screenshots/03-expense-list.png) | Expense list showing `"Expense added successfully."` banner, `₹20,000` row, Edit/Delete actions | Expense persistence, success feedback, and list rendering | EXP-07, EXP-09, EXP-10 |
| EV-07 | Expenses | Screenshot to be added | Expense list filtered by search term and category dropdown | Live search and category filtering | EXP-11, EXP-12 |
| EV-08 | Budget | [`screenshots/04-budget.png`](../screenshots/04-budget.png) | Monthly Budget page (`₹50,000` budget, `₹30,000` spent, `₹20,000` remaining, `60%`) | Budget creation, remaining calculation, and usage bar | BUD-01 |
| EV-09 | Budget | Screenshot to be added | Budget 80%+ near-limit warning and budget-exceeded banner | Warning (`>= 80%`) and exceeded (`> 100%`) states | BUD-02, BUD-05 |
| EV-10 | Dashboard | Screenshot to be added | Futuristic Dashboard UI showing KPIs, predictive telemetry, category ring, and 6-month trend | Final Dashboard analytics and visualizations | DASH-01, DASH-02 |
| EV-11 | MongoDB Atlas | [`screenshots/05-atlas-users-bcrypt.png`](../screenshots/05-atlas-users-bcrypt.png) | Atlas Data Explorer (`expenseflow.users`) displaying `$2b$10$...` hashed passwords | Passwords hashed with `bcrypt` in MongoDB Atlas | AUTH-01 |
| EV-12 | MongoDB Atlas | [`screenshots/06-atlas-expenses.png`](../screenshots/06-atlas-expenses.png) | Atlas Data Explorer (`expenseflow.expenses`) displaying `userId`-scoped documents | Real MongoDB Atlas persistence and user ownership | EXP-01, SEC-01 |
| EV-13 | Code0 Activities | [`screenshots/07-code0-architecture.png`](../screenshots/07-code0-architecture.png) | CodeZero Activity 1: Architecture Review (MVP Scope) | Independent Code0 architecture review | Code0 Activity 1 |
| EV-14 | Code0 Activities | [`screenshots/08-code0-auth-review.png`](../screenshots/08-code0-auth-review.png) | CodeZero Activity 2: Authentication & Security Review | Independent Code0 auth/security review | Code0 Activity 2 |
| EV-15 | Code0 Activities | [`screenshots/09-code0-expense-review.png`](../screenshots/09-code0-expense-review.png) | CodeZero Activity 3: Expense Management Review | Independent Code0 expense CRUD/PR review | Code0 Activity 3 |
| EV-16 | Code0 Activities | [`screenshots/10-code0-dashboard-review.png`](../screenshots/10-code0-dashboard-review.png) | CodeZero Activity 4: Dashboard & Budget Review | Independent Code0 aggregation/UTC/ownership review | Code0 Activity 4 |
| EV-17 | API / QA | Screenshot to be added | Phase 5 QA automated test summary (`31 / 31` + `4 / 4` live Atlas checks) | Phase 5 verification results | Phase 5 QA |
