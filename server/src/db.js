import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

export function createDatabase(filename = path.join(here, "../data/taskflow.sqlite")) {
  if (filename !== ":memory:") fs.mkdirSync(path.dirname(filename), { recursive: true });
  const db = new Database(filename);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'in-progress', 'done')),
      priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
      due_date TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
  `);

  const count = db.prepare("SELECT COUNT(*) AS count FROM tasks").get().count;
  if (count === 0) {
    const insert = db.prepare("INSERT INTO tasks (title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?)");
    const seed = db.transaction(() => {
      insert.run("Explore the TaskFlow dashboard", "Review the overview cards and task filters.", "done", "low", null);
      insert.run("Connect the frontend to the API", "Create, update and complete tasks from the browser.", "in-progress", "high", null);
      insert.run("Add your first personal task", "Use the New task button to get started.", "todo", "medium", null);
    });
    seed();
  }
  return db;
}
