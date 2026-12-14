# Bug & Observation Register — ExpenseFlow

## Functional Defects Found (Phase 5)
**None.**  
No functional defect was identified during Phase 5 test execution (`31 / 31` isolated backend QA tests passed, `4 / 4` live Vite-proxy/Atlas tests passed, `vite build` passed).

---

## Operational Observations & Limitations

| ID | Category | Observation / Limitation | Impact | Recommended Action |
|----|----------|--------------------------|--------|--------------------|
| OBS-01 | Test Environment | Interactive Chrome browser E2E (`FE-E2E`) was blocked because Chrome DevTools remote debugging (`DevToolsActivePort`) was unavailable on the host machine. | Automated browser DOM click-through, live browser console monitoring, and interactive F5/Logout UI checks could not be executed in Chrome. | Enable remote debugging (`chrome://inspect/#remote-debugging`) or run manual browser click-through / Playwright in future testing. |
| OBS-02 | Date / Timezone Handling | Monthly budget and dashboard aggregations use UTC month/year boundaries (`Date.UTC` in `server/src/utils/dateRange.js`), aligned with HTML `<input type="date">` (`YYYY-MM-DD` UTC parsing). | Around midnight UTC on the first/last day of a month, local timezone dates and UTC month boundaries can differ by a few hours. | Documented behavior for MVP; consider accepting/storing user timezone offset in a future version. |
| OBS-03 | Atlas Network Security | MongoDB Atlas Network Access currently includes `0.0.0.0/0` so rotating VPN/WARP/ISP IPs could connect during development and assessment testing. | Broad network access rule remains active while `0.0.0.0/0` is enabled. | Restrict Atlas IP Access List to trusted IP addresses after assessment evaluation is complete. |
| OBS-04 | MVP Hardening Trade-offs | JWTs are stored in `localStorage` without token revocation or login rate limiting, and `GET /api/expenses` returns unpaginated results. | Acceptable for a single-user/intern assessment MVP; would require hardening before public production deployment. | Add `express-rate-limit`, `HttpOnly` cookie auth with CSRF protection, and pagination in future iterations. |
