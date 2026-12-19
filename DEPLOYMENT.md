# CollabSphere deployment

The repository contains separate `frontend/` and `backend/` applications. The
production frontend must point `VITE_API_URL` at the backend's public API root,
including `/api` (for example, `https://your-backend.example.com/api`). Do not
include a trailing slash.

## Frontend Vercel project

- Import the repository and set **Root Directory** to `frontend`.
- Framework preset: **Vite**.
- Build command: `npm run build`.
- Output directory: `dist`.
- Install command: `npm install` (or leave Vercel's detected default).
- Add `VITE_API_URL` in Vercel Project Settings → Environment Variables for
  Production and Preview. Rebuild after changing it.
- `frontend/vercel.json` rewrites browser routes to `index.html`, so refreshing
  `/dashboard` and other React Router routes serves the SPA.

## Backend deployment

`frontend/.env.production` currently sets `VITE_API_URL` to the existing Render
backend and is tracked in this repository. Vercel will use it during the Vite
build; keep the Vercel Project Environment Variable set to the same API root so
Production and Preview builds have an explicit value.
If continuing to use that backend, configure its production `CLIENT_URL` to the
frontend's exact Vercel origin (and any other frontend origins that need access).
Set `VITE_API_URL` in Vercel to that backend's API root.

To deploy the backend as a separate Vercel project instead:

- Import the same repository as a second Vercel project and set **Root
  Directory** to `backend`.
- `backend/vercel.json` routes requests to the Express serverless function.
- Set `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and `CLIENT_URL` in the
  backend project's Vercel Environment Variables. `CLIENT_URL` is the frontend
  origin, without a path; comma-separate origins if needed.
- `PORT` is assigned by Vercel and is not a required dashboard variable. For
  local backend runs, it defaults to `5000`.
- Set the frontend project's `VITE_API_URL` to the backend deployment origin
  plus `/api`, then redeploy the frontend.

The backend also accepts optional `MONGO_DB_NAME`, `MONGO_CONNECT_TIMEOUT_MS`,
and `UPLOAD_DIR` settings. Never put backend secrets in `VITE_*` variables or
commit `.env` files.

## Upload storage limitation

The current file controller writes uploads to local disk and stores their
metadata in MongoDB. That works on a persistent backend host, but Vercel
Functions have temporary, non-durable storage. A Vercel-hosted backend therefore
cannot guarantee uploaded files will remain available across invocations or
deployments. Keep the backend on a persistent host such as the existing Render
deployment, or add a durable object-storage integration before moving file
uploads to Vercel Functions.

## Local commands

```sh
cd frontend && npm install && npm run build
cd ../backend && npm install && npm test
```

For local development, set backend variables in `backend/.env`; the frontend's
development API default is `http://localhost:5000/api`. For a production-like
frontend build, set `VITE_API_URL` to the deployed backend API root.
