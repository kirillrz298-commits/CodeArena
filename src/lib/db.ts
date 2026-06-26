import sqlite3 from "sqlite3";
import { open, Database } from "sqlite";
import path from "path";

let dbInstance: Database | null = null;

export async function getDb(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  // Database location in the workspace root
  const dbPath = path.resolve(process.cwd(), "codearena.db");

  dbInstance = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  // Create tables if they do not exist
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      firstName TEXT NOT NULL,
      lastName TEXT,
      avatar TEXT,
      bio TEXT,
      github TEXT,
      skillLevel TEXT DEFAULT 'beginner',
      xp INTEGER DEFAULT 0,
      level INTEGER DEFAULT 1,
      streak INTEGER DEFAULT 0,
      lastLoginDate TEXT,
      solvedChallenges TEXT DEFAULT '[]',
      unlockedAchievements TEXT DEFAULT '["first_steps"]',
      completedLessons TEXT DEFAULT '[]',
      registeredContests TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Safe migration for existing databases
  try {
    await dbInstance.exec(`ALTER TABLE users ADD COLUMN skillLevel TEXT DEFAULT 'beginner'`);
  } catch (err) {
    // Column already exists, ignore
  }

  return dbInstance;
}
