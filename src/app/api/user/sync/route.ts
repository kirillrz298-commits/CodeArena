import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const caSession = cookieStore.get("ca_session");

    if (!caSession || !caSession.value) {
      return NextResponse.json({ error: "Не авторизован." }, { status: 401 });
    }

    const userId = parseInt(caSession.value, 10);
    const { xp, level, solvedChallenges, unlockedAchievements, completedLessons, registeredContests } = await request.json();

    const db = await getDb();

    // Sync gamified states
    await db.run(
      `UPDATE users 
       SET xp = COALESCE(?, xp),
           level = COALESCE(?, level),
           solvedChallenges = COALESCE(?, solvedChallenges),
           unlockedAchievements = COALESCE(?, unlockedAchievements),
           completedLessons = COALESCE(?, completedLessons),
           registeredContests = COALESCE(?, registeredContests)
       WHERE id = ?`,
      [
        xp,
        level,
        solvedChallenges ? JSON.stringify(solvedChallenges) : null,
        unlockedAchievements ? JSON.stringify(unlockedAchievements) : null,
        completedLessons ? JSON.stringify(completedLessons) : null,
        registeredContests ? JSON.stringify(registeredContests) : null,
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
    console.error("Game sync error:", error);
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера при синхронизации прогресса." },
      { status: 500 }
    );
  }
}
