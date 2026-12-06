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

test("rejects invalid task input and unknown routes", async () => {
  await request(app).post("/api/tasks").send({ title: " " }).expect(400);
  await request(app).get("/api/not-a-route").expect(404);
});

test("stats endpoint returns numeric totals", async () => {
  const response = await request(app).get("/api/tasks/stats").expect(200);
  assert.equal(typeof response.body.data.total, "number");
});
