import { Router, type IRouter } from "express";
import { db, checkinDatesTable, userStreaksTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

function getTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

function getMonthDates(year: number, month: number): string[] {
  const dates: string[] = [];
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0);
  for (let d = start; d <= end; d.setDate(d.getDate() + 1)) {
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

async function updateStreak(userId: string): Promise<{ currentStreak: number; longestStreak: number; totalDays: number; checkedInToday: boolean; checkinDates: string[] }> {
  const today = getTodayDate();

  const allCheckins = await db
    .select()
    .from(checkinDatesTable)
    .where(eq(checkinDatesTable.userId, userId))
    .orderBy(desc(checkinDatesTable.date));

  const checkinDateSet = new Set(allCheckins.map((c) => c.date));
  const alreadyCheckedIn = checkinDateSet.has(today);

  if (!alreadyCheckedIn) {
    await db.insert(checkinDatesTable).values({ userId, date: today });
    checkinDateSet.add(today);
  }

  const sortedDates = Array.from(checkinDateSet).sort();
  const totalDays = sortedDates.length;

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 1;

  for (let i = sortedDates.length - 1; i >= 0; i--) {
    const date = new Date(sortedDates[i]);
    const prevDate = i > 0 ? new Date(sortedDates[i - 1]) : null;

    if (i === sortedDates.length - 1) {
      const todayObj = new Date(today);
      const diff = Math.floor((todayObj.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      if (diff <= 1) {
        currentStreak = 1;
      }
    }

    if (prevDate) {
      const diff = Math.floor((date.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diff === 1) {
        tempStreak++;
        if (i === sortedDates.length - 1 || currentStreak > 0) {
          currentStreak = tempStreak;
        }
      } else {
        if (tempStreak > longestStreak) longestStreak = tempStreak;
        tempStreak = 1;
        if (i < sortedDates.length - 1) currentStreak = 0;
      }
    }
  }

  if (tempStreak > longestStreak) longestStreak = tempStreak;
  if (currentStreak === 0 && sortedDates.length > 0) {
    const lastDate = new Date(sortedDates[sortedDates.length - 1]);
    const todayObj = new Date(today);
    const diff = Math.floor((todayObj.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diff <= 1) currentStreak = tempStreak;
  }

  const existing = await db
    .select()
    .from(userStreaksTable)
    .where(eq(userStreaksTable.userId, userId));

  if (existing.length === 0) {
    await db.insert(userStreaksTable).values({
      userId,
      currentStreak,
      longestStreak,
      totalDays,
      lastCheckin: today,
    });
  } else {
    await db
      .update(userStreaksTable)
      .set({
        currentStreak,
        longestStreak: Math.max(longestStreak, existing[0].longestStreak),
        totalDays,
        lastCheckin: today,
      })
      .where(eq(userStreaksTable.userId, userId));
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const monthDates = getMonthDates(currentYear, currentMonth);
  const thisMonthCheckins = Array.from(checkinDateSet).filter((d) => monthDates.includes(d));

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, existing[0]?.longestStreak ?? 0),
    totalDays,
    checkedInToday: true,
    checkinDates: thisMonthCheckins,
  };
}

router.get("/streak", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const today = getTodayDate();
  const allCheckins = await db
    .select()
    .from(checkinDatesTable)
    .where(eq(checkinDatesTable.userId, req.user.id))
    .orderBy(desc(checkinDatesTable.date));

  const checkinDateSet = new Set(allCheckins.map((c) => c.date));
  const checkedInToday = checkinDateSet.has(today);

  const [streakRow] = await db
    .select()
    .from(userStreaksTable)
    .where(eq(userStreaksTable.userId, req.user.id));

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const monthDates = getMonthDates(currentYear, currentMonth);
  const thisMonthCheckins = Array.from(checkinDateSet).filter((d) => monthDates.includes(d));

  res.json({
    currentStreak: streakRow?.currentStreak ?? 0,
    longestStreak: streakRow?.longestStreak ?? 0,
    totalDays: streakRow?.totalDays ?? 0,
    checkedInToday,
    checkinDates: thisMonthCheckins,
  });
});

router.post("/streak/checkin", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const result = await updateStreak(req.user.id);
  res.json(result);
});

export default router;
