# Aidlink

**Aidlink** is a full-stack legal awareness and legal aid web application featuring a responsive frontend, Node.js REST API backend, and SQLite database integration.

## Features
- **Legal Awareness Library**: Browse and search categorized legal guides with an interactive reader modal.
- **Pro Bono Lawyer Directory**: Filter verified advocates by legal specialization.
- **Legal Aid Request Portal**: Submit confidential aid requests stored directly in SQLite.
- **Live Case Tracker**: View submitted aid requests and their current review status.
- **User Accounts**: Register and sign in via the backend authentication API.

## Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend**: Node.js built-in HTTP server (`backend/server.js`)
- **Database**: SQLite via Node.js built-in `node:sqlite` (`backend/db.js`)

## Getting Started
```bash
npm start
```
Then open `http://localhost:3000` in your browser.

## MySQL Database Setup (Optional)
Aidlink uses built-in SQLite by default so it runs immediately with zero setup. To connect to MySQL:
1. Copy `.env.example` to `.env` and set `DB_CLIENT=mysql` with your MySQL credentials.
2. Import the schema:
   ```bash
   mysql -u root -p < backend/mysql_schema.sql
   ```
3. Install `mysql2`:
   ```bash
   npm install mysql2
   ```
