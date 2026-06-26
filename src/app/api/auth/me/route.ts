import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { cookies } from "next/headers";
import { updateStreakIfNeeded } from "@/lib/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const caSession = cookieStore.get("ca_session");

    if (!caSession || !caSession.value) {
      return NextResponse.json({ authenticated: false }, { status: 200 });
    }

    const userId = parseInt(caSession.value, 10);
    if (isNaN(userId)) {
      return NextResponse.json({ authenticated: false }, { status: 200 });
    }

    const db = await getDb();
    const user = await db.get(
      "SELECT id, email, firstName, lastName, avatar, bio, github, skillLevel, xp, level, streak, lastLoginDate, solvedChallenges, unlockedAchievements, completedLessons, registeredContests FROM users WHERE id = ?",
      [userId]
    );

    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 200 });
    }

    // Auto-update streak on daily visit entry
    const streakResult = await updateStreakIfNeeded(db, user);
    user.streak = streakResult.streak;

    // Format fields
    user.solvedChallenges = JSON.parse(user.solvedChallenges);
    user.unlockedAchievements = JSON.parse(user.unlockedAchievements);
    user.completedLessons = JSON.parse(user.completedLessons);
    user.registeredContests = JSON.parse(user.registeredContests);

    return NextResponse.json({ authenticated: true, user });

  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
}

