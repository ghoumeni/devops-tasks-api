const sqlite3 = require("sqlite3").verbose();
const path = require("path");

function createDb(dbPath) {
const resolvedPath =
dbPath || process.env.DB_PATH || path.join(__dirname, "../tasks.db");

const db = new sqlite3.Database(resolvedPath);

db.serialize(() => {
db.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0
  )
`);
});

return db;
}

module.exports = { createDb };
