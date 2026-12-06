# TaskFlow — Full-Stack Task Manager

A responsive, local-first task management application demonstrating practical full-stack development: React UI, REST API, SQLite persistence, validation, error handling, and automated backend tests.

## Features
- Create, edit, complete, search, filter, and delete tasks.
- Dashboard statistics for total, in-progress, completed, and high-priority work.
- Priority, status, description, and optional due date.
- Responsive mobile-first dashboard.
- Express REST API with Zod validation, safe SQL parameters, HTTP status codes, and centralized error handling.
- Local SQLite database with automatic sample tasks on first run.
- Automated API tests using Node's test runner and Supertest.

## Free stack
React 18, Vite, Node.js, Express, SQLite (better-sqlite3), Zod, Helmet, Lucide icons, and Supertest. No paid service, API key, cloud database, or external account is required. The UI uses system font fallbacks and has no required third-party runtime service.

## Run in GitHub Codespaces (mobile workflow)
1. Open this repository on GitHub and choose **Code → Codespaces → Create codespace** on branch `feat/taskflow-full-stack` (or use the default branch after merging the PR).
2. Wait for the browser VS Code editor to load.
3. Open **Terminal → New Terminal**.
4. Run:

```bash
node -v
npm -v
npm install
npm run dev
```

5. Codespaces detects two ports: **5173** (React frontend) and **5000** (Express API).
6. Open the **Ports** tab and open port **5173** in your browser. Keep both ports private.
7. Use the forwarded Codespaces URL for port 5173 on your phone. Vite proxies all `/api` requests to port 5000 automatically.

Use Node.js 20 or newer.

## Commands

```bash
npm run dev       # Start frontend and backend together
npm test          # Run backend API tests
npm run build     # Build the frontend
npm run check     # Run tests and frontend build
npm start         # Start the backend only
```

Stop both development servers with Ctrl+C.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/tasks` | List tasks; optional status, priority, q filters |
| GET | `/api/tasks/stats` | Dashboard statistics |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

## Structure
```
client/src/App.jsx
client/src/main.jsx
client/src/styles.css
client/vite.config.js
server/src/app.js
server/src/db.js
server/src/index.js
server/test/api.test.js
package.json
```

## Local data
The SQLite file is created at `server/data/taskflow.sqlite` and ignored by Git. It remains in the Codespace filesystem. Delete that file to reset demo data; sample tasks are inserted on next startup. This portfolio demo does not implement login or collect personal data.

## Troubleshooting
- **Frontend cannot reach API:** run `npm run dev` so both services start; check ports 5173 and 5000 in Codespaces.
- **Route not found:** use the documented `/api/...` endpoints. The frontend uses the Vite proxy.
- **Install errors:** verify Node.js 20+ and retry `npm install`.
- **Port already in use:** stop the earlier terminal process with Ctrl+C, then restart.

## License
MIT
