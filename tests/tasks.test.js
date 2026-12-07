const request = require("supertest");
const { buildApp } = require("../src/app");
const { createDb } = require("../src/db");

describe("API Tasks", () => {
  let app;
  let db;

  beforeEach(() => {
    db = createDb(":memory:");
    app = buildApp(db);
  });

  afterEach((done) => {
    db.close(done);
  });

  test("GET /health retourne 200 ok", async () => {
    const res = await request(app).get("/health");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  test("POST /tasks crée une tâche puis GET /tasks la retourne", async () => {
    const created = await request(app)
      .post("/tasks")
      .send({ title: "Tester mon API" });

    expect(created.statusCode).toBe(201);
    expect(created.body.title).toBe("Tester mon API");
    const list = await request(app).get("/tasks");
    expect(list.statusCode).toBe(200);
    expect(list.body.length).toBe(1);
  });

  test("POST /tasks sans title retourne 400", async () => {
    const res = await request(app).post("/tasks").send({});
    expect(res.statusCode).toBe(400);
  });

  test("DELETE /tasks/:id supprime une tâche existante", async () => {
    const created = await request(app)
      .post("/tasks")
      .send({ title: "Tâche à supprimer" });

    expect(created.statusCode).toBe(201);
    const del = await request(app).delete(`/tasks/${created.body.id}`);
    expect([200, 204]).toContain(del.statusCode);

    const list = await request(app).get("/tasks");
    expect(list.statusCode).toBe(200);
    expect(list.body).toEqual([]);
  });
});
