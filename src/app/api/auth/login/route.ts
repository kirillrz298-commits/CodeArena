import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verifyPassword, updateStreakIfNeeded } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Пожалуйста, введите email и пароль." },
        { status: 400 }
      );
    }

    const db = await getDb();
    
    // Find user by email
    const user = await db.get("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
    if (!user) {
      return NextResponse.json(
        { error: "Неверный адрес электронной почты или пароль." },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordCorrect = verifyPassword(password, user.password);
    if (!isPasswordCorrect) {
      return NextResponse.json(
        { error: "Неверный адрес электронной почты или пароль." },
        { status: 401 }
      );
    }

    // Calculate and update streak based on real dates
    await updateStreakIfNeeded(db, user);


    // Fetch updated user profile
    const updatedUser = await db.get(
      "SELECT id, email, firstName, lastName, avatar, bio, github, skillLevel, xp, level, streak, solvedChallenges, unlockedAchievements, completedLessons, registeredContests FROM users WHERE id = ?",
      [user.id]
    );

    // Format JSON array columns
    updatedUser.solvedChallenges = JSON.parse(updatedUser.solvedChallenges);
    updatedUser.unlockedAchievements = JSON.parse(updatedUser.unlockedAchievements);
    updatedUser.completedLessons = JSON.parse(updatedUser.completedLessons);
    updatedUser.registeredContests = JSON.parse(updatedUser.registeredContests);

    const response = NextResponse.json({ success: true, user: updatedUser });
    response.cookies.set("ca_session", String(updatedUser.id), { path: "/", maxAge: 60 * 60 * 24 * 7 });
    return response;

  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера при входе." },
      { status: 500 }
    );
  }
}
