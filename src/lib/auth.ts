import crypto from "crypto";

// Secure native hashing using PBKDF2 (built-in node module, zero-dependencies)
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const verifyHash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return hash === verifyHash;
}

import { Database } from "sqlite";

export async function updateStreakIfNeeded(
  db: Database,
  user: { id: number; streak: number; lastLoginDate?: string | null }
) {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;

  const lastLoginStr = user.lastLoginDate;
  let newStreak = user.streak || 1;

  if (lastLoginStr) {
    if (lastLoginStr === todayStr) {
      return { streak: newStreak, lastLoginDate: todayStr };
    }
    const today = new Date(todayStr);
    const lastLogin = new Date(lastLoginStr);
    const diffTime = today.getTime() - lastLogin.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      newStreak += 1;
    } else if (diffDays > 1) {
      newStreak = 1;
    }
  } else {
    newStreak = 1;
  }

  await db.run(
    "UPDATE users SET streak = ?, lastLoginDate = ? WHERE id = ?",
    [newStreak, todayStr, user.id]
  );
  return { streak: newStreak, lastLoginDate: todayStr };
}

