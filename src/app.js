const express = require("express");
const { createDb } = require("./db");

function buildApp(dbInstance) {
const app = express();
const db = dbInstance || createDb();

app.use(express.json());

app.get("/health", (req, res) => {
res.status(200).json({ status: "ok" });
});

app.get("/tasks", (req, res) => {
db.all("SELECT id, title, completed FROM tasks ORDER BY id DESC", [], (err, rows) => {
  if (err) return res.status(500).json({ error: err.message });
  res.status(200).json(
    rows.map((r) => ({ ...r, completed: Boolean(r.completed) }))
  );
});
});

app.post("/tasks", (req, res) => {
const { title } = req.body;
if (!title || typeof title !== "string" || !title.trim()) {
  return res.status(400).json({ error: "Le champ 'title' est obligatoire." });
}

db.run(
  "INSERT INTO tasks (title, completed) VALUES (?, 0)",
  [title.trim()],
  function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({
      id: this.lastID,
      title: title.trim(),
      completed: false
    });
  }
);
});

app.delete("/tasks/:id", (req, res) => {
const { id } = req.params;
db.run("DELETE FROM tasks WHERE id = ?", [id], function (err) {
  if (err) return res.status(500).json({ error: err.message });
  if (this.changes === 0) {
    return res.status(404).json({ error: "Tâche introuvable." });
  }
  res.status(204).send();
});
});

return app;
}

module.exports = { buildApp };
