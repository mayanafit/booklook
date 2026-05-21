# BookLook Monorepo

This repository is organized into two services:

- `frontend/` — React + Vite application
- `backend/` — Express API with SQLite wishlist storage

## Local Development

### Install dependencies

From the repository root:

```bash
npm install
```

### Run frontend only

```bash
npm run dev:frontend
```

### Run backend only

```bash
npm run dev:backend
```

### Run both services together

```bash
npm run dev:all
```

## Docker Setup

Build and run both services with Docker Compose:

```bash
docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5001`

## Environment Variables

Docker Compose reads a root-level `.env` file from the repository root. Create a file named `.env` alongside `docker-compose.yml`:

```env
VITE_GOOGLE_BOOKS_API_KEY=YOUR_API_KEY_HERE
VITE_API_URL=http://localhost:5001/api
```

The frontend Docker build uses these values during the build so `import.meta.env.VITE_GOOGLE_BOOKS_API_KEY` and `import.meta.env.VITE_API_URL` are set correctly.

For local frontend development (not Docker), keep `frontend/.env`:

```env
VITE_GOOGLE_BOOKS_API_KEY=YOUR_API_KEY_HERE
VITE_API_URL=http://localhost:5000/api
```

### Rebuild Docker frontend when the API key changes

```bash
export VITE_GOOGLE_BOOKS_API_KEY=YOUR_API_KEY_HERE
docker-compose build --no-cache frontend
docker-compose up --force-recreate
```

## Backend API

The backend provides a wishlist service for visitor-specific wishlists.

Endpoints:

- `GET /api/wishlist/:visitorId` — get wishlist items for a visitor
- `POST /api/wishlist` — add a wishlist item
- `DELETE /api/wishlist/:visitorId/:bookId` — remove a wishlist item

## Project Structure

- `frontend/` — React app, Vite config, frontend Dockerfile
- `backend/` — Express API, SQLite database, backend Dockerfile
- `docker-compose.yml` — orchestrates frontend and backend services
- `.gitignore` — ignores local secrets, build artifacts, and database files

## Notes

- The backend stores wishlist data in `backend/data/wishlist.sqlite`
- Visitor IDs can be generated on the client and used to separate wishlist entries
- `frontend/.env` is used by Vite to configure the Google Books key and API URL
