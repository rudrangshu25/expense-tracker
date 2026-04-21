# Expense Tracker API (TypeScript)

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
npm start
```

## Docker (API + Nginx)

From the `server` directory:

```bash
docker compose up --build -d
```

Check logs:

```bash
docker compose logs -f
```

Stop services:

```bash
docker compose down
```

Notes:

- The API container listens on internal port `5000`.
- Nginx proxies external traffic to the API and exposes host port `80` by default.
- To use another host port, set `NGINX_PORT` before running compose.
- In mobile app env, you can use `http://<your-lan-ip>` (no `:5000`) when Nginx is on port `80`.

## Environment

Copy `.env.example` to `.env` and set values as needed.

- `PORT` - API server port (default: `4000`)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret used to sign JWT access tokens
- `JWT_EXPIRES_IN` - Access token expiration value (default: `1d`)

## Endpoints

- `GET /` - Basic server message
- `GET /api/health` - Health check endpoint
- `POST /api/auth/signup` - Register user and issue access token
- `POST /api/auth/signin` - Authenticate user and issue access token
- `GET /api/auth/me` - Get current authenticated user profile
- `POST /api/auth/logout` - Stateless logout acknowledge endpoint
- `GET /api/auth/session` - Protected sample route that returns `req.userId`
