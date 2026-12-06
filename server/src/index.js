import { createApp } from "./app.js";
import { createDatabase } from "./db.js";

const PORT = Number(process.env.PORT) || 5000;
const db = createDatabase(process.env.DB_FILE || undefined);
const app = createApp(db);

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`TaskFlow API listening on http://localhost:${PORT}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
