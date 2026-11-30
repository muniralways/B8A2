# EventHive API

EventHive is a REST API for creating events and booking tickets. Organizers can create and manage their own events, and attendees can book seats, view their bookings, and cancel tickets. Authentication is JWT based and all data is stored in PostgreSQL.

## Tech Stack

- Node.js + TypeScript
- Express
- PostgreSQL (`pg` Pool, raw SQL)
- Zod for request validation
- JWT + bcrypt for authentication

## Live API

- Base URL: `TODO: add deployment URL`
- Health check: `GET /api/v1/events` (returns the events list)

## Setup

Requirements: Node.js 22+ and a PostgreSQL database (Neon, Supabase, or local).

```bash
git clone https://github.com/muniralways/B8A2.git
cd B8A2
npm ci
cp .env.example .env
```

Fill in `DATABASE_URL` and `JWT_SECRET` in `.env`, then create the tables:

```bash
psql "$DATABASE_URL" -f schema.sql
```

Start the dev server:

```bash
npm run dev
```

The API runs on `http://localhost:5000` by default. The server also runs the table bootstrap on startup, so an existing empty database gets the required tables automatically.

Other commands:

```bash
npm run typecheck   # TypeScript check
npm run build       # compile to dist/
npm start           # run the compiled build
```

## Environment Variables

| Variable | Required | Example | Description |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Yes | `postgresql://user:pass@host/db?sslmode=require` | PostgreSQL connection string |
| `JWT_SECRET` | Yes | `a-long-random-string` | Secret used to sign JWT tokens |
| `JWT_EXPIRES_IN` | No | `7d` | Token lifetime, defaults to `7d` |
| `PORT` | No | `5000` | HTTP port, defaults to `5000` |

## Roles

- `attendee` (default): browse events, book tickets, view and cancel own bookings.
- `organizer`: everything an attendee can do, except booking their own events. Can also create, update, and delete their own events.

## API Endpoints

Base path: `/api/v1`

Protected endpoints accept either header:

```http
Authorization: Bearer <JWT_TOKEN>
```

or

```http
Authorization: <JWT_TOKEN>
```

---

### 1. Register

`POST /api/v1/auth/signup` — Public

`role` is optional and defaults to `attendee`. Allowed values: `attendee`, `organizer`.

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

Success `201`:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: `400` validation failure, `409` email already registered.

---

### 2. Login

`POST /api/v1/auth/login` — Public

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success `200`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors: `400` validation failure, `401` invalid email or password.

---

### 3. Create Event

`POST /api/v1/events` — Protected (organizer only)

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

`available_seats` starts equal to `total_seats`. `organizer_id` comes from the JWT, not the body.

Success `201`:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: `400` validation failure, `401`, `403` caller is not an organizer.

---

### 4. Get All Events

`GET /api/v1/events` — Public

Optional search:

```text
GET /api/v1/events?search=TypeScript
```

Search is a case-insensitive partial match on `title` or `description`. Without search, events are returned newest first. An empty result returns `200` with `"data": []`.

Success `200`:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

---

### 5. Get Single Event

`GET /api/v1/events/:id` — Public

Success `200`:

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: `400` invalid id, `404` event not found.

---

### 6. Update Event

`PATCH /api/v1/events/:id` — Protected (organizer who owns the event)

At least one of these fields is required: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

When `total_seats` changes, `available_seats` is recalculated as `new total_seats - confirmed tickets sold`. If the new total is lower than the sold count, the request is rejected. Updating `price` does not change existing bookings.

Success `200`:

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Errors: `400` validation failure / empty body / total seats below tickets sold, `401`, `403` not the owner, `404`.

---

### 7. Delete Event

`DELETE /api/v1/events/:id` — Protected (organizer who owns the event)

An event with confirmed bookings cannot be deleted. Cancelled bookings are removed together with the event.

Success `200`:

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Errors: `400` event has confirmed bookings, `401`, `403` not the owner, `404`.

---

### 8. Book Event Tickets

`POST /api/v1/bookings` — Protected (attendee or organizer)

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Rules:

- Event must exist.
- Organizers cannot book their own events.
- The event date must not have passed.
- `available_seats` must be at least `tickets_booked`.
- `total_price = event.price * tickets_booked`.
- Seats are decremented and the booking is stored with status `confirmed` in a single atomic query.

Success `201`:

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors: `400` validation failure / insufficient seats / event already started, `401`, `403` organizer booking own event, `404` event not found.

---

### 9. Get User Bookings

`GET /api/v1/bookings` — Protected (any authenticated user)

Returns only the logged-in user's bookings, newest first.

Success `200`:

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty list returns `200` with `"data": []`. Errors: `401`.

---

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` — Protected (booking owner)

Rules:

- Booking must exist.
- Only the user who made the booking can cancel it.
- An already cancelled booking returns `409`.
- A booking for an event that already started cannot be cancelled.
- On success the booking status becomes `cancelled` and the booked seats are added back to the event.

Success `200`:

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Errors: `400` invalid id / event already started, `401`, `403` booking belongs to another user, `404`, `409` already cancelled.

---

## Error Format

Validation errors:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "tickets_booked", "message": "Must be at least 1" }
  ]
}
```

Business rule errors only include `success` and `message`:

```json
{
  "success": false,
  "message": "Insufficient available seats for this event"
}
```

Missing or invalid token:

```json
{
  "success": false,
  "message": "Missing or invalid token"
}
```

---

## Project Structure

```text
src/
  app.ts
  server.ts
  config/
    db.ts
    env.ts
    initDb.ts
  middleware/
    auth.middleware.ts
    error.middleware.ts
  modules/
    auth/
    event/
    booking/
  utils/
schema.sql
.env.example
```

Each module follows the same flow: route -> controller -> service -> repository. Controllers read `req.user.id` from the verified JWT for protected actions.

## Interview Video

`TODO: add Google Drive or YouTube link`
