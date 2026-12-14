# Environment & Setup Report — ExpenseFlow

## 1. Recorded Development Environment

| Component | Version / Detail |
|-----------|------------------|
| Operating System | Windows |
| Node.js | `v22.23.2` |
| npm | `10.9.8` |
| VS Code | Not recorded |
| Frontend Framework | React `^18.3.1`, React Router DOM `^7.1.5` |
| Frontend Bundler | Vite `^6.1.0` (`@vitejs/plugin-react ^4.3.4`, `vite 6.4.6` installed) |
| Backend Framework | Express `^4.21.2` |
| Database & ODM | MongoDB Atlas (`cluster0.smyezhg.mongodb.net`), Mongoose `^8.9.5` (local `mongod.exe` 8.3 also present on host) |
| Auth & Utilities | `bcrypt ^5.1.1`, `jsonwebtoken ^9.0.2`, `cors ^2.8.5`, `dotenv ^16.4.7` |
| Browser | Microsoft Edge / Google Chrome (exact version Not recorded) |
| Project Path | `D:\MAIN PROJECT\navin mern stack projec\ExpenseFlow` |
| Backend Port | `5000` (configurable via `PORT`) |
| Frontend Port | `5173` (configured in `client/vite.config.js`; Vite falls back to `5174` if `5173` is busy) |

---

## 2. Required Environment Variables

### Backend (`server/.env`)
Template provided in `server/.env.example`:
- `PORT` — HTTP port for Express server (default `5000`)
- `NODE_ENV` — `development` or `production`
- `MONGO_URI` — MongoDB connection string (MongoDB Atlas SRV URI or local MongoDB URI)
- `JWT_SECRET` — secret string used to sign and verify JWT tokens
- `JWT_EXPIRES_IN` — JWT lifetime (default `7d`)
- `CLIENT_URL` — allowed CORS origin (default `http://localhost:5173`)

### Frontend (`client/.env`, optional)
Template provided in `client/.env.example`:
- `VITE_API_URL` — API base URL (defaults to `/api` via Vite dev proxy when unset)

*(No secret values are stored in documentation or `.env.example`; real `.env` files are excluded by `.gitignore`.)*

---

## 3. Setup Commands

```powershell
# Install dependencies
npm --prefix server install
npm --prefix client install

# Start backend (watch mode)
npm run dev:server

# Start frontend (Vite dev server)
npm run dev:client

# Build frontend for production
npm run build:client
```
