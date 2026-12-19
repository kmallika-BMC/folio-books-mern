# Code0 AI Development Log (Assessment Worksheet)

> **Important:** Complete each activity yourself inside VS Code using the **Code0** extension, then replace the bracketed placeholders below with the **exact** prompt you sent, Code0's actual suggestions, what you independently verified/edited, and the final result. Do **not** claim Code0 performed work you did not run with it.

Copy your completed entries into Section 13 of `README.md` before submitting.

---

## Activity 1 — Understanding Project Architecture
- **Target files to open:** `backend/src/app.js`, `backend/src/server.js`, `frontend/src/App.jsx`
- **Problem / Goal:** Map how the React frontend talks to Express routes, middleware, and MongoDB models so I can explain the request lifecycle in my interview.
- **Prompt given to Code0:** `[Paste exact prompt]`
- **Suggestions Code0 provided:** `[Summarize actual response]`
- **Independent verification:** `[e.g., Traced a GET /api/books?q=Dune request from Home.jsx -> services/api.js -> bookRoutes.js -> Book model and verified in browser DevTools Network tab]`
- **Final result:** `[What you learned or documented]`

---

## Activity 2 — Reviewing / Improving a React Component
- **Target files to open:** `frontend/src/components/books/BookCard.jsx` or `frontend/src/pages/Home.jsx`
- **Problem / Goal:** Review accessibility, loading/empty states, or responsive layout in the storefront catalog.
- **Prompt given to Code0:** `[Paste exact prompt]`
- **Suggestions Code0 provided:** `[Summarize actual response]`
- **Independent verification:** `[e.g., Applied/tested the change, ran npm --prefix frontend run build, and inspected desktop + mobile widths]`
- **Final result:** `[Keep/modify/reject decision and outcome]`

---

## Activity 3 — Reviewing / Extending an Express REST API Route
- **Target files to open:** `backend/src/routes/bookRoutes.js` or `backend/src/routes/orderRoutes.js`
- **Problem / Goal:** Inspect query filtering, pagination edge cases, or atomic stock decrement logic (and compensating rollback on failure).
- **Prompt given to Code0:** `[Paste exact prompt]`
- **Suggestions Code0 provided:** `[Summarize actual response]`
- **Independent verification:** `[e.g., Tested with Postman collection + npm --prefix backend test]`
- **Final result:** `[Outcome]`

---

## Activity 4 — MongoDB Integration & Persistence Verification
- **Target files to open:** `backend/src/config/db.js`, `backend/src/models/Book.js`, `backend/src/scripts/seedData.js`
- **Problem / Goal:** Confirm Mongoose 9 schema indexes, connection handling, and Atlas/local MongoDB persistence (data survives server restarts when `USE_IN_MEMORY_DB=false`).
- **Prompt given to Code0:** `[Paste exact prompt]`
- **Suggestions Code0 provided:** `[Summarize actual response]`
- **Independent verification:** `[e.g., Switched USE_IN_MEMORY_DB=false, ran npm run seed, restarted server, and confirmed books stayed in MongoDB]`
- **Final result:** `[Outcome]`

---

## Activity 5 — Validation, Auth & Error Handling Audit
- **Target files to open:** `backend/src/validators/schemas.js`, `backend/src/middleware/auth.js`, `backend/src/middleware/errorHandler.js`
- **Problem / Goal:** Check Zod v4 schemas, RBAC guards (`protect`, `restrictTo('admin')`), and centralized error responses for 400/401/403/404/409 edge cases.
- **Prompt given to Code0:** `[Paste exact prompt]`
- **Suggestions Code0 provided:** `[Summarize actual response]`
- **Independent verification:** `[e.g., Ran the Error & Security Checks folder in Postman and verified all 17 tests pass]`
- **Final result:** `[Outcome]`
