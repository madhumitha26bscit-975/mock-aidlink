# Aidlink

**Aidlink** is a full-stack legal awareness and legal aid application designed to simplify complex legal information and resource directories.

## Description

Legal information about legal aid resource directories can be difficult to understand when presented in complex terms. This project makes essential concepts easier to learn through concise explanations and topic-specific references.

---

## App Workflow

```mermaid
flowchart TD
    A["User Opens Aidlink"] --> B["Sign In / Register"]
    B --> C["User Dashboard"]
    C --> D["Legal Awareness & Indian Laws"]
    C --> E["Legal Aid Directory & Search"]
    C --> F["Legal Assistant Chatbot"]
    C --> G["Submit Legal Aid Request"]
    G --> H["Track Request Status: Pending / In Progress / Completed"]
    H --> I["Notifications & Legal Updates"]
    I --> J["Submit Feedback & Reviews"]
    K["Admin Dashboard"] --> L["Manage Users, Legal Resources, Directory & Activities"]
    G --> K
```

### Step-by-Step Workflow
1. **Access & Authentication:** Users open Aidlink (via web browser or Android APK) and create an account or sign in securely with email, password, mobile number, and location. Password recovery is supported via a 6-digit reset code.
2. **User Dashboard:** Displays key platform statistics, legal awareness highlights, quick-access legal services, and recent important updates.
3. **Learn in Simple Language:** Users browse **Legal Awareness Guides** and **Indian Laws & Citizens' Rights** (Articles 14, 19, 21, 39A, RTI Act, Consumer Protection Act, POSH Act, IT Act) written as plain-language explanations with key takeaways.
4. **Search Legal Aid Directory:** Users search and filter **Legal Aid Centres, NGOs, Legal Organisations, and Pro Bono Lawyers** by location, category, and keyword, and view full contact details and available services.
5. **Guided Help via Chatbot:** The built-in Legal Assistant chatbot answers basic legal awareness questions and directs users to the relevant Aidlink pages and helplines.
6. **Submit a Legal Assistance Request:** Users describe their legal problem, select a category and urgency level, and receive an instant reference ticket ID.
7. **Track Status & Receive Notifications:** Users track requests through **Pending → In Progress → Completed** statuses and view notifications for request updates and announcements.
8. **Feedback & Multilingual Support:** Users share reviews and suggestions with star ratings, and switch between **English** and **Tamil** (`frontend/i18n.js`).
9. **Admin Management:** Administrators oversee live metrics, application activities, registered users, legal resources, aid requests, and legal aid directory entries (Add / Edit / Update / Delete).

---

## Key Pages
| Page | Purpose |
| --- | --- |
| `index.html` | Landing page, stats, awareness library, lawyer directory |
| `login.html` | Secure sign-in with forgot/reset password flow |
| `register.html` | Registration with name, email, mobile, location & password strength |
| `dashboard.html` | User dashboard with legal awareness, services & updates |
| `rights.html` | Indian laws & citizens' rights in simple language |
| `directory.html` | Searchable legal aid centres, NGOs & organisations with detail modals |
| `request-aid.html` | Confidential legal assistance request form with receipt ID |
| `track.html` | Request tracking (**Pending**, **In Progress**, **Completed**) |
| `notifications.html` | Request status updates & legal announcements |
| `chatbot.html` | Legal awareness assistant chatbot |
| `feedback.html` | User reviews, star ratings & suggestions |
| `profile.html` | Profile editing, change password & account management |
| `admin.html` | Admin dashboard for users, resources, directory & activities |

---

## Download Android App (APK)
- **Direct APK Download:** [Download Aidlink.apk](https://github.com/madhumitha26bscit-975/mock-aidlink/raw/8341d57/Aidlink.apk)
- **Compatibility:** Android 7.0+ (API 24–34), signed with v1/v2/v3 schemes, includes offline support for all 13 pages.

---

## Tech Stack
- **Frontend:** HTML5, CSS3 (modern blue & white UI), Vanilla JavaScript (ES6+)
- **Backend:** Node.js REST API (`backend/server.js`)
- **Database:** SQLite (`node:sqlite`, zero-config default in `backend/db.js`) + optional MySQL (`backend/mysql_schema.sql`, `backend/mysql.js`)
- **Security:** Salted `crypto.scryptSync` password hashing, `crypto.timingSafeEqual` verification, input validation & RBAC helpers (`backend/security.js`)
- **Mobile Packaging:** Android WebView APK (`android-app/`)

---

## Getting Started

### Run Locally
```bash
npm start
```
Open `http://localhost:3000` in your browser.

### Optional MySQL Setup
1. Copy `.env.example` to `.env` and set `DB_CLIENT=mysql` with your MySQL credentials.
2. Import the schema:
   ```bash
   mysql -u root -p < backend/mysql_schema.sql
   ```
3. Install `mysql2`:
   ```bash
   npm install mysql2
   ```

### API Smoke Test
With the server running:
```bash
node backend/test_api.js
```
