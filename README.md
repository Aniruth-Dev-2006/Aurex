# Aurex

AI-powered ad creative platform for generating, editing, adapting, and publishing campaign creatives.

Aurex combines AI copy generation, visual editing, and platform adaptation in one workflow:
Brand Lock -> Generate -> Variants -> Adapt -> Publish.

## Overview

Aurex is a full-stack project with:
- Frontend: React + Vite app for campaign creation and creative editing.
- Backend: Express API for auth, profile management, sessions, and Instagram publishing.
- AI layer: Groq-based copy generation and style suggestions.
- Canvas editor: Konva-powered editable ad layouts with export support.

## Key Features

- AI ad copy generation (headline, subtitle, CTA + style suggestions).
- Brand settings workflow (colors, mood, font, logo text).
- Variant editing in a drag-and-edit canvas editor.
- Multi-platform adaptation view (carousel-based preview/publish flow).
- Auth system with local login/signup and Google OAuth.
- Profile management with avatar upload.
- Instagram publish endpoint via Meta Graph API.

## Tech Stack

### Frontend
- React 19 + Vite
- Tailwind CSS
- React Router
- Konva + React Konva
- Lucide React

### Backend
- Node.js + Express
- MongoDB + Mongoose
- Passport (Local + Google OAuth)
- Express Session + connect-mongo
- Multer (file uploads)

### AI
- Groq OpenAI-compatible chat endpoint
- Model used in code: llama-3.3-70b-versatile

## Repository Structure

```text
Aurex/
  frontend/
    src/
      components/
      context/
      lib/
      views/
  server/
    config/
    middleware/
    models/
    routes/
  AUREX_PROJECT.md
  Aurex.json
```

## Prerequisites

- Node.js 18+
- npm
- MongoDB instance (Atlas or local)
- Google OAuth credentials (optional, required for Google login)
- Meta credentials (optional, required for Instagram publish)

## Local Setup

### 1. Clone and install

```bash
git clone https://github.com/dinesh4o/Aurex.git
cd Aurex

cd frontend
npm install

cd ../server
npm install
```

### 2. Configure environment files

Create `server/.env`:

```env
PORT=3000
NODE_ENV=development

# Frontend URL allowed by CORS
CLIENT_URL=http://localhost:5173

# Public backend base URL (used in OAuth callback and media URLs)
SERVER_URL=http://localhost:3000

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<db>
SESSION_SECRET=replace_with_a_long_random_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

FACEBOOK_PAGE_TOKEN=your_facebook_page_token
FACEBOOK_PAGE_ID=your_facebook_page_id
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

### 3. Run both services

Backend terminal:

```bash
cd server
npm run dev
```

Frontend terminal:

```bash
cd frontend
npm run dev
```

Open the frontend at `http://localhost:5173`.

## Scripts

### Frontend (`frontend/package.json`)
- `npm run dev` -> start Vite dev server
- `npm run build` -> production build
- `npm run preview` -> preview production build
- `npm run lint` -> run ESLint

### Backend (`server/package.json`)
- `npm run dev` -> start server with nodemon
- `npm start` -> start server with node

## API Endpoints (Current)

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/auth/google`
- `GET /api/auth/google/callback`
- `POST /api/auth/set-password`
- `POST /api/auth/change-password`

### Profile
- `GET /api/profile`
- `PUT /api/profile`
- `POST /api/profile/avatar`
- `DELETE /api/profile/avatar`

### Instagram
- `GET /api/instagram/status`
- `POST /api/instagram/publish`

### Health
- `GET /api/health`

## Notes and Known Issues

- The Groq key is currently hardcoded in `frontend/src/lib/grok.js` for MVP behavior.
- Move AI credentials to environment variables before production.
- ComfyUI/image generation integration is still evolving.
- Publish flows include simulated behavior in some UI paths.
- Appearance and Billing settings are placeholder sections.

## Security Recommendation

If this repository has ever contained real API keys in code, rotate those keys immediately and replace with environment-based configuration.

## Contributors

- Dinesh
- Aniruth
