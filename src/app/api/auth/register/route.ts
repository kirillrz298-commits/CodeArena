import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password, firstName, lastName, avatar, skillLevel } = await request.json();

    if (!email || !password || !firstName) {
      return NextResponse.json(
        { error: "Пожалуйста, заполните все обязательные поля." },
        { status: 400 }
      );
    }

    const db = await getDb();
    
    // Check if email already exists
    const existingUser = await db.get("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
    if (existingUser) {
      return NextResponse.json(
        { error: "Пользователь с таким email уже зарегистрирован." },
        { status: 400 }
      );
    }

    const hashedPassword = hashPassword(password);
    const userAvatar = avatar || "🦊";
    const defaultBio = "Passionate developer building CodeArena!";

    const userSkillLevel = skillLevel || "beginner";

    // Insert user into database
    const result = await db.run(
      `INSERT INTO users (email, password, firstName, lastName, avatar, bio, skillLevel, solvedChallenges, unlockedAchievements, completedLessons, registeredContests, xp, level, streak)
       VALUES (?, ?, ?, ?, ?, ?, ?, '[]', '["first_steps"]', '[]', '[]', 650, 1, 1)`,
      [email.toLowerCase(), hashedPassword, firstName, lastName || null, userAvatar, defaultBio, userSkillLevel]
    );

    const newUser = await db.get(
      "SELECT id, email, firstName, lastName, avatar, bio, github, skillLevel, xp, level, streak, solvedChallenges, unlockedAchievements, completedLessons, registeredContests FROM users WHERE id = ?",
      [result.lastID]
    );

    // Format fields
    newUser.solvedChallenges = JSON.parse(newUser.solvedChallenges);
    newUser.unlockedAchievements = JSON.parse(newUser.unlockedAchievements);
    newUser.completedLessons = JSON.parse(newUser.completedLessons);
    newUser.registeredContests = JSON.parse(newUser.registeredContests);

    // Return created user profile and set mock session cookie
    const response = NextResponse.json({ success: true, user: newUser });
    response.cookies.set("ca_session", String(newUser.id), { path: "/", maxAge: 60 * 60 * 24 * 7 });
    return response;

  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера при регистрации." },
      { status: 500 }
    );
  }
}
