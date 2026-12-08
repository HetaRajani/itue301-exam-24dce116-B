# SwiftParcel Courier Booking & Tracking System

React (Vite) + Express + MongoDB (Mongoose)

## MongoDB Setup
1. Create a MongoDB Atlas cluster (or run MongoDB locally) and a database user.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, `PORT`.
3. Seed hubs: `cd backend && node seed.js`
4. Agent account: register normally, then set `role: "agent"` for that document in the `Customer` collection.

## Run Backend
    cd backend
    npm install
    npm start

## Run Frontend
    cd frontend
    cp .env.example .env
    npm install
    npm run dev

## Richardson Maturity Model: Level 2
Resources have their own URIs (/auth, /hubs, /parcels) and use HTTP verbs (GET, POST, PATCH) with proper status codes.
It is not Level 3 because responses contain no hypermedia (HATEOAS) links.

## Bundle Size (npm run build)
| Build | Main JS | Gzip |
|---|---|---|
| Before lazy loading | 264.92 kB | 84.21 kB |
| After lazy loading | 267.02 kB | 84.99 kB |

AgentPanel is split into its own 0.23 kB chunk. The main bundle did not shrink because the panel is only a placeholder,
smaller than the code that lazy loading adds. The saving would appear as the panel grows.

## Cache Timing (GET /api/v1/hubs)
| Request | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 59.08 | 1.92 |
| 2 | 43.91 | 1.85 |
| 3 | 43.50 | 1.30 |
| Average | 48.83 | 1.69 |

Measured against the local API with sequential Node.js `fetch` requests; the cache was invalidated between each pair. The HIT average was about 29 times faster in this run.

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
Each instance has its own node-cache, so a hub update clears only one copy and the others serve stale data until the TTL ends.
The in-process EventEmitter stays inside one instance, so a pending notification is lost if that instance crashes or restarts.
Replace node-cache with a shared Redis cache, and EventEmitter with a durable message queue (BullMQ or RabbitMQ).
Services then stay stateless: shared state lives outside, so any instance can handle any request.
