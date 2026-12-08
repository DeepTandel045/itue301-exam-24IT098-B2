# SwiftParcel Courier Booking & Tracking System (SET A)

**Course:** ITUE301 — Advanced Web Development Frameworks (CHARUSAT · CSPIT)  
**Repository:** `itue301-exam-24IT098-B2`  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

---

## Project Structure

```text
itue301-exam-24IT098-B2/
├── backend/
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── NavBar.jsx
    │   │   ├── ParcelCard.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   │   ├── AgentPanel.jsx
    │   │   ├── BookParcelPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   └── MyParcelsPage.jsx
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## MongoDB Setup Steps

1. Start MongoDB locally on port `27017` (or use a MongoDB Atlas connection string).
2. In `backend/`, copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   ```
3. Seed the database with 4 hubs (including 1 non-operational hub) and demo accounts:
   ```bash
   cd backend
   npm run seed
   ```
   - **Customer demo login:** `customer@swiftparcel.in` / `Customer123!`
   - **Agent demo login:** `agent@swiftparcel.in` / `Agent123!`
   - **Collections created:** `Customer`, `Hub`, `Parcel` (viewable in MongoDB Compass under database `swiftparcel`).

---

## Backend Run Instructions

```bash
cd backend
npm install
# Create .env from .env.example (see MongoDB Setup Steps)
npm start
# or: node server.js
```

The API server listens on `http://localhost:5000` (all endpoints under `/api/v1/`).

---

## Frontend Run Instructions

1. In `frontend/`, copy `.env.example` to `.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

---

## Task 2: Lazy Loading Bundle Size Comparison

Measured with `npm run build` (`vite build`) in `frontend/`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Main JS Gzip | Separate Lazy Chunk |
| --- | --- | --- | --- |
| Before `React.lazy` (static `AgentPanel` import) | `184.90 kB` | `59.04 kB` | None |
| After `React.lazy` + `Suspense` | `182.46 kB` | `58.79 kB` | `AgentPanel-*.js` (`3.75 kB`, gzip `1.50 kB`) |

---

## Task 3: Richardson Maturity Model Level

**Level:** **Level 2 (HTTP Verbs & Status Codes)**  
The SwiftParcel API models domain entities as plural REST resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`) and pairs them with standard HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not embed HATEOAS hypermedia action links.

---

## Task 5(b): `GET /api/v1/hubs` Cache Response-Time Evidence

Measured against `GET http://127.0.0.1:5000/api/v1/hubs` (with cache invalidation via `PATCH /api/v1/hubs/:id` between rounds):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | 13.62 | 3.05 |
| Run 2 | 3.73 | 2.56 |
| Run 3 | 3.24 | 3.22 |
| **Average** | **6.86 ms** | **2.94 ms** |

**Interpretation:** Cache hits cut average response latency by more than half (`2.94 ms` vs `6.86 ms`, and sub-millisecond inside Express route execution) because `node-cache` serves the hub list directly from RAM instead of querying MongoDB over TCP.

---

## Task 5(d): Horizontal Scaling Analysis (3 Backend Instances)

If SwiftParcel runs 3 Express instances behind a load balancer, an in-process `node-cache` creates **stale and inconsistent caches** because a `PATCH /api/v1/hubs/:id` invalidation only clears memory on the single instance that handled the write, leaving the other 2 instances serving outdated hub data. Similarly, an in-process `EventEmitter` restricts `'parcel-booked'` events to the originating process memory, so notifications are lost if that instance restarts or cannot be distributed to dedicated worker processes. To keep the API servers **stateless**, replace `node-cache` with a shared external cache such as **Redis**, and replace the local `EventEmitter` with a persistent distributed message broker/queue such as **Redis Streams / BullMQ / RabbitMQ**.
