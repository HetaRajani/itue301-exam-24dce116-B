# SwiftParcel Courier Booking & Tracking System

React (Vite) + Express.js + MongoDB (Mongoose)

## MongoDB Setup
1. Create a MongoDB Atlas cluster (or run MongoDB locally) and a database user.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, `PORT`.
3. Seed hubs: `cd backend && node seed.js`
4. Agent account: register normally, then set `role: "agent"` for that document in the `Customer` collection.

## Run Backend
    cd backend
    npm install
    npm start   # runs node server.js

## Run Frontend
    cd frontend
    cp .env.example .env   # sets VITE_API_URL (default http://localhost:5001/api/v1)
    npm install
    npm run dev

> Never commit `.env` files; only `.env.example` templates are committed.

## API Endpoints (`/api/v1`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a customer (`role` defaults to `customer`) |
| POST | `/api/v1/auth/login` | Public | Verify password and issue 1h JWT |
| GET | `/api/v1/hubs` | Public | List hubs (`node-cache`, 60s TTL) |
| PATCH | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate cache |
| POST | `/api/v1/parcels` | Customer | Book a parcel and emit `parcel-booked` |
| GET | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner | Cancel own `booked` parcel |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Move parcel to next status |

## Richardson Maturity Model: Level 2
Resources have their own URIs (/auth, /hubs, /parcels) and use HTTP verbs (GET, POST, PATCH) with proper status codes.
It is not Level 3 because responses contain no hypermedia (HATEOAS) links.

## Bundle Size (npm run build)
| Build | Main JS | Gzip |
|---|---|---|
| Before lazy loading | 265.38 kB | 84.34 kB |
| After lazy loading | 267.02 kB | 84.99 kB |

AgentPanel is split into its own 0.23 kB chunk. The main bundle did not shrink because the panel is only a
placeholder, smaller than the code that lazy loading adds. The saving would appear as the panel grows.

## Cache Timing (GET /api/v1/hubs)
| Request | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 28 | 7 |
| 2 | 33 | 8 |
| 3 | 42 | 7 |
| Average | 34.3 | 7.3 |

Cache hits are much faster because the data comes from memory instead of MongoDB Atlas.

## Event-Driven Background Processing
A custom `ParcelEvents` class extending Node.js `EventEmitter` (`backend/events/parcelEvents.js`) exports a shared instance, and `backend/listeners/notificationListener.js` registers its listener at server startup.
After `POST /api/v1/parcels` saves a parcel, it emits `parcel-booked` and immediately returns HTTP `201` without waiting for notification completion.
The listener simulates an asynchronous 2-second notification (`[NOTIFY] start` and `[NOTIFY] done` with timestamps) and catches errors so failures never crash the server.

## Validation Error Example
An invalid parcel weight above the schema maximum returns HTTP 400:

```json
{
    "success": false,
    "message": "Validation failed",
    "errors": [
        "Path `weightKg` (31) is more than maximum allowed value (30)."
    ]
}
```

## Scaling Analysis (3 instances behind a load balancer)
Each instance has its own `node-cache`, so caches become inconsistent when a hub update invalidates only one instance's copy while others serve stale data.
In-process `EventEmitter` events are not shared across instances, and pending notifications are lost if that instance crashes or restarts.
Replace `node-cache` with a shared Redis cache, and replace in-process event processing with a shared message broker such as RabbitMQ (or BullMQ).
Services then stay stateless: shared state lives outside, so any instance behind the load balancer can handle any request consistently.
