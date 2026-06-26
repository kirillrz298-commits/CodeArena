const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
const path = require("path");

async function main() {
  const dbPath = path.resolve(__dirname, "../codearena.db");
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  const users = await db.all("SELECT id, email, firstName, lastName, skillLevel, completedLessons FROM users");
  console.log(JSON.stringify(users, null, 2));
}

main().catch(err => console.error(err));
