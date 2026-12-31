# Aidlink — Legal Awareness & Legal Aid Platform

**Aidlink** is a complete full-stack legal awareness and legal aid web application featuring a modern blue & white frontend, Node.js REST API backend, SQLite (default) & MySQL database integration, security helpers, English/Tamil i18n, chatbot, and an admin management console.

## Pages
- `index.html` — Landing page, live stats, awareness guides, lawyer directory, quick aid request
- `login.html` — Secure sign-in with show/hide password and forgot/reset password flow
- `register.html` — Registration with name, email, mobile, location, and password strength meter
- `dashboard.html` — User dashboard with legal services, awareness highlights, and updates
- `rights.html` — Indian laws and citizens' rights explained in simple language
- `directory.html` — Searchable Legal Aid Centres, NGOs, and Legal Organisations with detail modals
- `request-aid.html` — Confidential legal assistance request form with reference ID receipt
- `track.html` — Request status tracker (**Pending**, **In Progress**, **Completed**)
- `notifications.html` — Request updates and important legal announcements
- `chatbot.html` — Legal awareness assistant chatbot
- `feedback.html` — Reviews, star ratings, and suggestions
- `profile.html` — User profile editing, change password, and account management
- `admin.html` — Admin dashboard for overview stats, activities, requests, resources, legal aid info, and users

## Security
- Salted `crypto.scryptSync` password hashing with `crypto.timingSafeEqual` verification (`backend/security.js`)
- Input validation and sanitization helpers
- Role-based access control (`requireRole`) helper

## Database
- **SQLite (default, zero-config):** `backend/db.js` automatically initializes and seeds all tables (`users`, `admins`, `password_resets`, `legal_categories`, `legal_resources`, `lawyers`, `aid_requests`, `legal_updates`, `indian_rights`, `aid_directory`, `activity_logs`, `notifications`, `feedback`).
- **MySQL (optional):** Copy `.env.example` to `.env`, set `DB_CLIENT=mysql`, import `backend/mysql_schema.sql`, and install `mysql2`.

## Running & Deployment
```bash
npm start
```
The server starts on `http://localhost:3000` (configurable via `PORT` environment variable) and serves both the frontend static assets and all `/api/*` endpoints.

### Smoke Test
With the server running:
```bash
node backend/test_api.js
```
