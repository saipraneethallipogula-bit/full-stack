import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createDatabase } from "../src/db.js";

let db;
let app;
before(() => {
  db = createDatabase(":memory:");
  app = createApp(db);
});
after(() => db.close());

test("health endpoint reports API status", async () => {
  const response = await request(app).get("/api/health").expect(200);
  assert.equal(response.body.status, "ok");
});

test("tasks endpoint returns seeded tasks", async () => {
  const response = await request(app).get("/api/tasks").expect(200);
  assert.ok(response.body.count >= 1);
  assert.ok(Array.isArray(response.body.data));
});

test("task filters reject invalid values and accept valid filters", async () => {
  await request(app).get("/api/tasks?status=unknown").expect(400);
  await request(app).get("/api/tasks?priority=urgent").expect(400);
  const response = await request(app).get("/api/tasks?status=todo&q=first").expect(200);
  assert.ok(response.body.data.every((task) => task.status === "todo"));
});

test("creates, updates and deletes a task", async () => {
  const created = await request(app).post("/api/tasks").send({
    title: "Test task", description: "Created by automated test", priority: "high"
  }).expect(201);
  const id = created.body.data.id;
  assert.equal(created.body.data.title, "Test task");

  const updated = await request(app).patch(`/api/tasks/${id}`).send({ status: "done" }).expect(200);
  assert.equal(updated.body.data.status, "done");

  await request(app).delete(`/api/tasks/${id}`).expect(204);
  await request(app).get(`/api/tasks/${id}`).expect(404);
});

test("rejects invalid task input, empty patches and invalid IDs", async () => {
  await request(app).post("/api/tasks").send({ title: " " }).expect(400);
  await request(app).patch("/api/tasks/1").send({}).expect(400);
  await request(app).patch("/api/tasks/invalid").send({ status: "done" }).expect(400);
  await request(app).delete("/api/tasks/0").expect(400);
});

test("returns useful errors for malformed JSON and unknown routes", async () => {
  await request(app).post("/api/tasks").set("Content-Type", "application/json").send("{").expect(400);
  const missing = await request(app).get("/api/not-a-route").expect(404);
  assert.equal(missing.body.error, "Route not found");
});

test("stats endpoint returns numeric totals", async () => {
  const response = await request(app).get("/api/tasks/stats").expect(200);
  for (const key of ["total", "todo", "inProgress", "done", "highPriority"]) {
    assert.equal(typeof response.body.data[key], "number");
  }
});
