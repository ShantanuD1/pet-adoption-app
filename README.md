# Pet Adoption Website (Single Admin - Demo)

## Requirements
- Node.js (v14+ recommended)
- MongoDB running locally (default: mongodb://127.0.0.1:27017)

## Setup
1. Clone or extract this project.
2. Run `npm install` to install dependencies.
3. Copy `.env.example` to `.env` and set values (ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET).
4. Start MongoDB locally.
5. Run `npm run seed` to insert demo data (demo user & demo pets).
6. Start server: `npm start` (or `npm run dev` if using nodemon).
7. Open `http://localhost:3000`

## Admin Login
Use the credentials set in `.env` (ADMIN_EMAIL and ADMIN_PASSWORD) to login as admin at `/login`.

## Notes
- Uploaded images are stored in `public/uploads`. Demo images are in `public/images`.
- Adding a pet from the admin dashboard will immediately appear on public pages.
