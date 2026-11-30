# Cafe backend

## Setup

Use `.env.example` as a reference and add any missing variables to your existing
`.env`; keep the current MongoDB and email settings. Set a strong private
`JWT_SECRET`, `RIDER_REGISTRATION_CODE`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
Do not commit `.env`. Rider registration requires the configured registration
code; admin login uses the configured email/password.

Install dependencies with `npm install`, then start the API with `npm run dev`
or `npm start`. The API listens on port 3000 by default.

## Rider API

All endpoints below are prefixed with `/api/riders`. Authenticated requests
require `Authorization: Bearer <token>`.

| Method | Path | Access |
| --- | --- | --- |
| POST | `/register` | Public, registration code required |
| POST | `/login` | Public |
| GET | `/me` | Rider |
| PATCH | `/me` | Rider |
| PATCH | `/me/availability` | Rider |
| POST | `/location` | Rider |
| GET | `/orders/available` | Rider |
| GET | `/orders/active` | Rider |
| POST | `/orders/:orderId/accept` | Rider |
| PATCH | `/orders/:orderId/status` | Rider |
| POST | `/orders/:orderId/complete` | Rider |
| GET | `/earnings?period=today\|week\|month` | Rider |

## Customer and administrator orders

Customer order routes are prefixed with `/api/orders` and require a customer
bearer token: `POST /` places an order using current database menu prices, and
`GET /mine` returns the signed-in customer's order history.

Administrator routes are prefixed with `/api/admin`. `POST /login` exchanges
the configured administrator credentials for a 12-hour bearer token.
Authenticated `GET /orders` lists orders, and
`PATCH /orders/:orderId/status` advances a pending order to `Cooking`, a
cooking order to `Ready`, or cancels an order before preparation.
Food creation, editing, and deletion also require the administrator token.

Available rider deliveries are persisted orders whose status is `Ready` and
which have not yet been assigned. Rider delivery updates are validated in
sequence; completion records the rider's earnings and delivery count.
