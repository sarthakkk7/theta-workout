# Theta Workout

MERN workout tracker: React, Tailwind, Recharts, Express, MongoDB (Mongoose), JWT and bcrypt.

Features: accounts, private workout CRUD, exercise library with custom exercises, routines, session and rest timers, volume chart, personal records, import of old localStorage data.

## Run
    cd server && npm install && cp .env.example .env   # fill in .env
    npm run dev
    # second terminal
    cd client && npm install && npm run dev

## Deploy
Server (e.g. Render): root `server`, build `npm install`, start `npm start`, set MONGODB_URI, JWT_SECRET, CLIENT_URL.
Client (e.g. Vercel): root `client`, set VITE_API_URL to `https://YOUR-API/api`.

## How it works
Login returns a JWT. The client sends it with each request, `protect` verifies it, and every query filters by that user id.
Stats are calculated from saved records, so there is no separate progress collection.
