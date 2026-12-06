import express from "express";
import cors from "cors";
import helmet from "helmet";
import { z } from "zod";

const taskInput = z.object({
  title: z.string().trim().min(1, "A title is required").max(120),
  description: z.string().trim().max(1000).optional().default(""),
  status: z.enum(["todo", "in-progress", "done"]).optional().default("todo"),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  due_date: z.string().date().nullable().optional().default(null)
});

const taskPatch = taskInput.partial().refine((value) => Object.keys(value).length > 0, {
  message: "Provide at least one field to update"
});

export function createApp(db) {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
  app.use(express.json({ limit: "20kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "TaskFlow API", timestamp: new Date().toISOString() });
  });

  app.get("/api/tasks", (req, res) => {
    const { status, priority, q } = req.query;
    const conditions = [];
    const params = [];
    if (status && ["todo", "in-progress", "done"].includes(status)) {
      conditions.push("status = ?");
      params.push(status);
    }
    if (priority && ["low", "medium", "high"].includes(priority)) {
      conditions.push("priority = ?");
      params.push(priority);
    }
    if (typeof q === "string" && q.trim()) {
      conditions.push("(title LIKE ? OR description LIKE ?)");
      params.push(`%${q.trim()}%`, `%${q.trim()}%`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const tasks = db.prepare(`SELECT * FROM tasks ${where} ORDER BY CASE status WHEN 'in-progress' THEN 0 WHEN 'todo' THEN 1 ELSE 2 END, due_date IS NULL, due_date ASC, created_at DESC`).all(...params);
    res.json({ data: tasks, count: tasks.length });
  });

  app.get("/api/tasks/stats", (_req, res) => {
    const stats = db.prepare(`
      SELECT COUNT(*) AS total,
        SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END) AS todo,
        SUM(CASE WHEN status = 'in-progress' THEN 1 ELSE 0 END) AS inProgress,
        SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done,
        SUM(CASE WHEN priority = 'high' AND status != 'done' THEN 1 ELSE 0 END) AS highPriority
      FROM tasks
    `).get();
    res.json({ data: Object.fromEntries(Object.entries(stats).map(([key, value]) => [key, value ?? 0])) });
  });

  app.post("/api/tasks", (req, res) => {
    const parsed = taskInput.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    const { title, description, status, priority, due_date } = parsed.data;
    const result = db.prepare("INSERT INTO tasks (title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?)")
      .run(title, description, status, priority, due_date);
    const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(result.lastInsertRowid);
    return res.status(201).json({ data: task });
  });

  app.patch("/api/tasks/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: "Invalid task ID" });
    const parsed = taskPatch.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
    if (!existing) return res.status(404).json({ error: "Task not found" });
    const fields = parsed.data;
    const keys = Object.keys(fields);
    const assignments = keys.map((key) => `${key} = ?`).join(", ");
    db.prepare(`UPDATE tasks SET ${assignments}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .run(...keys.map((key) => fields[key]), id);
    return res.json({ data: db.prepare("SELECT * FROM tasks WHERE id = ?").get(id) });
  });

  app.delete("/api/tasks/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: "Invalid task ID" });
    const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
    if (!result.changes) return res.status(404).json({ error: "Task not found" });
    return res.status(204).end();
  });

  app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });
  return app;
}
