# Attestatsiya Plus

A premium, responsive certification preparation platform for students.

## Features

- Student login with cookie-based JWT auth
- Admin dashboard and user management
- MongoDB-backed categories, tests, results, videos and leaderboard
- Beautiful glassmorphism UI with animations and charts

## Run locally

1. Install dependencies: `npm install`
2. Create a `.env` file from `.env.example`
3. Start the server: `npm start`
4. Open `http://localhost:5000/`

## Notes

- Important data is stored in MongoDB via the Node.js backend.
- This prototype uses cookie-based auth and does not rely on browser local storage for account data.
