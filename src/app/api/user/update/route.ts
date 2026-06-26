import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { cookies } from "next/headers";
import { hashPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const caSession = cookieStore.get("ca_session");

    if (!caSession || !caSession.value) {
      return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
    }

    const userId = parseInt(caSession.value, 10);
    const { firstName, lastName, bio, github, avatar, email, password } = await request.json();

    const db = await getDb();

    // Verify email uniqueness if being updated
    if (email) {
      const existingUser = await db.get("SELECT id FROM users WHERE email = ? AND id != ?", [email.toLowerCase(), userId]);
      if (existingUser) {
        return NextResponse.json(
          { error: "Пользователь с таким email уже зарегистрирован." },
          { status: 400 }
        );
      }
    }

    let hashedPassword = null;
    if (password && password.trim() !== "") {
      hashedPassword = hashPassword(password);
    }
    
    // Update user profile fields
    await db.run(
      `UPDATE users 
       SET firstName = COALESCE(?, firstName),
           lastName = COALESCE(?, lastName),
           bio = COALESCE(?, bio),
           github = COALESCE(?, github),
           avatar = COALESCE(?, avatar),
           email = COALESCE(?, email),
           password = COALESCE(?, password)
       WHERE id = ?`,
      [
        firstName || null, 
        lastName !== undefined ? lastName : null, 
        bio !== undefined ? bio : null, 
        github !== undefined ? github : null, 
        avatar || null, 
        email ? email.toLowerCase() : null,
        hashedPassword,
        userId
      ]
    );


    const updatedUser = await db.get(
      "SELECT id, email, firstName, lastName, avatar, bio, github, skillLevel, xp, level, streak, solvedChallenges, unlockedAchievements, completedLessons, registeredContests FROM users WHERE id = ?",
      [userId]
    );

    // Format array columns
    updatedUser.solvedChallenges = JSON.parse(updatedUser.solvedChallenges);
    updatedUser.unlockedAchievements = JSON.parse(updatedUser.unlockedAchievements);
    updatedUser.completedLessons = JSON.parse(updatedUser.completedLessons);
    updatedUser.registeredContests = JSON.parse(updatedUser.registeredContests);

    return NextResponse.json({ success: true, user: updatedUser });

  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера при обновлении профиля." },
      { status: 500 }
    );
  }
}
