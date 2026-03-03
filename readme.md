# Event Booking System

A scalable backend for managing events, user bookings, and audit logs.

## Tech stack

- PostgreSQL — primary relational database
- Redis — distributed locking and cache
- Elasticsearch — audit logging / search
- Node.js & Express (TypeScript) — API layer
- Docker Compose — development infrastructure (Postgres, Redis, Elasticsearch, Kibana, Kafka)

## Getting started

1. Start infrastructure

```bash
cd highlevel
docker compose up -d
```

Services started include Postgres, Redis, Elasticsearch, Kibana and pgAdmin.

2. Initialize backend

```bash
cd backend
npm install
npm run setup    # creates DB tables & ES indexes
npm run dev      # start server (nodemon + ts-node)
```

The API listens on port 3000 by default.



## Example API flow

1) Create user

Request

```http
POST /users
Content-Type: application/json

{
  "name": "Dharmesh",
  "mobile": "+919782072149"
}
```

Response

```json
{ "id": "c005cce7-f091-4abc-ab21-4ec34fd16b34" }
```

2) Create event

Request

```http
POST /events
Content-Type: application/json

{
  "name": "Event-1",
  "capacity": 20
}
```

Response

```json
{
  "id": "5cc5214b-787b-4fd1-8e29-8a78336eab33",
  "name": "Event-1",
  "capacity": 20,
  "bookedCount": 0,
  "status": "ACTIVE"
}
```

3) Book slot

Request

```http
POST /bookings
Content-Type: application/json

{
  "userId": "a4e9c354-0e21-4277-a640-37e25a719843",
  "eventId": "5cc5214b-787b-4fd1-8e29-8a78336eab33",
  "numberOfSpots": 1
}
```

Response

```json
{
  "id": "4a2d7292-5c97-4205-b129-7bd0727288d3",
  "userId": "a4e9c354-0e21-4277-a640-37e25a719843",
  "eventId": "5cc5214b-787b-4fd1-8e29-8a78336eab33",
  "status": "ACTIVE",
  "numberOfSpots": 1,
  "cancelledSpots": 0
}
```

## Assumptions & business rules

- One user may create multiple bookings
- One user may book multiple spots within a booking
- Event capacity cannot be updated after creation
- Users can cancel partial or full slots
- Users cannot increase slots on an existing booking
- Distributed locking prevents over‑booking
- Audit logs are stored in Elasticsearch

## Concurrency handling

- PostgreSQL row‑level locking via `FOR UPDATE`
- Redis distributed locks on events
- Transactions ensure atomic booking / cancellation flows

## Audit API

Endpoints support filtering by `eventId`, `userId`, `bookingId` and pagination (`limit` / `offset`).

## Health check

```
GET /health
```

Returns status of PostgreSQL, Redis and Elasticsearch.

## Frontend — Admin UI (Next.js)

The frontend is a Next.js admin interface for the backend APIs.

Features

- Create and fetch users
- Create, list and update events
- Book and cancel event slots
- View booking details
- Search audit logs
- Monitor system health

Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3001 (frontend) — backend should run at http://localhost:3000

The frontend base URL can be overridden with `NEXT_PUBLIC_API_BASE`.

## Ports

- Backend: 3000
- Frontend: 3001

For more details, see the source under `backend/src/controllers`, `services`, and `repositories`.
