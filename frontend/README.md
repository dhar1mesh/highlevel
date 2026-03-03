# Highlevel Frontend (Next.js)

This is a simple admin UI that exercises **every backend endpoint** exposed by the Highlevel backend.

## Endpoints covered

- `GET /health`
- `POST /user`
- `GET /user?id=...` / `GET /user?mobile=...`
- `GET /user/:id`
- `POST /event`
- `GET /event`
- `GET /event/:id`
- `PUT /event/:id`
- `POST /booking`
- `PUT /booking/cancel/:bookingId`
- `GET /booking/event/:eventId`
- `GET /booking/:bookingId`
- `GET /audit` (supports `eventId`, `userId`, `bookingId`, `limit`, `offset`)

## Run locally

1. Start backend dependencies from repo root:

```bash
cd highlevel
docker compose up -d
```

2. Start the backend:

```bash
cd backend
npm i
npm run setup
npm run dev
```

3. Start the frontend:

```bash
cd ../frontend-nextjs
cp .env.example .env.local
npm i
npm run dev
```

Open `http://localhost:3001` if Next picks that port, or whatever it prints.

> If your backend runs on a different host/port, update `NEXT_PUBLIC_API_BASE` in `.env.local`.
