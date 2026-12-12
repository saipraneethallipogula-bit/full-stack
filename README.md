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

## One-command setup and startup

**Prerequisite:** Install Node.js 20 or newer (npm is normally included with Node.js). The launcher checks these tools and stops with instructions if either is missing. It automatically installs the project's npm packages when they are missing or incomplete.

From the repository root, run:

```bash
sh start.sh
```

The launcher will:
1. Check that Node.js 20+ and npm are available.
2. Install project dependencies if they are missing or incomplete.
3. Run backend API tests and build the frontend.
4. Start the Express API and React/Vite frontend together.

Keep the terminal open while using the app. Press **Ctrl+C** to stop both development servers.

### GitHub Codespaces (including mobile browser workflow)
1. Open the repository on GitHub and choose **Code → Codespaces → Create codespace**.
2. In the browser VS Code editor, open **Terminal → New Terminal**.
3. Run `sh start.sh` from the repository root.
4. When Codespaces detects the ports, open **5173** from the **Ports** tab. The frontend proxies `/api` requests to the backend on port **5000**.
5. Use the forwarded frontend URL in your phone browser. Keep both ports private unless you intentionally need public access.

### Other terminal environments
The launcher is a POSIX shell script and can be run with `sh start.sh` on Linux, macOS, and compatible mobile terminal environments that provide Node.js 20+, npm, and a POSIX shell. It does not attempt to install or upgrade Node.js itself because that process depends on the operating system and may require administrator access.

## Manual commands

```bash
npm install       # Install dependencies
npm run dev       # Start frontend and backend together
npm test          # Run backend API tests
npm run build     # Build the frontend
npm run check     # Run tests and frontend build
npm start         # Start the backend only
```

## Ports
| Port | Service |
|---|---|
| 5173 | React frontend (Vite) |
| 5000 | Express REST API |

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
start.sh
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
- **Node.js/npm not found:** install Node.js 20+ (npm is normally bundled), reopen the terminal, and run `sh start.sh`.
- **Frontend cannot reach API:** keep `sh start.sh` running; check that Codespaces forwarded ports 5173 and 5000.
- **Route not found:** use the documented `/api/...` endpoints. The frontend uses the Vite proxy.
- **Native SQLite dependency install fails:** use a supported Node.js version and ensure your system has the build tools required by `better-sqlite3` if a prebuilt binary is unavailable.
- **Port already in use:** stop the earlier server with Ctrl+C, then rerun `sh start.sh`.

## License
MIT
