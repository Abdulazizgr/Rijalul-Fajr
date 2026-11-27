import { prisma } from "./prisma";

export function getTodayCampaignDate(): string {
  // Use Africa/Addis_Ababa timezone (UTC+3)
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Addis_Ababa",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now); // Output format: YYYY-MM-DD
}

export async function recalculateUserStreak(userId: string): Promise<{
  currentStreak: number;
  longestStreak: number;
  totalDaysAttended: number;
  totalDaysEligible: number;
}> {
  // Fetch all attendance records chronologically
  const records = await prisma.attendanceRecord.findMany({
    where: { memberId: userId },
    orderBy: { campaignDate: "asc" },
  });

  let currentStreak = 0;
  let longestStreak = 0;
  let totalDaysAttended = 0;
  const totalDaysEligible = records.length;
  let lastAttendDate: string | null = null;

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    if (rec.status === "PRESENT") {
      totalDaysAttended++;
      if (lastAttendDate) {
        // Check date difference between lastAttendDate and rec.campaignDate
        const prev = new Date(lastAttendDate + "T00:00:00Z");
        const curr = new Date(rec.campaignDate + "T00:00:00Z");
        const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          currentStreak += 1;
        } else if (diffDays > 1) {
          currentStreak = 1; // broken streak restarted
        }
      } else {
        currentStreak = 1;
      }
      lastAttendDate = rec.campaignDate;
      if (currentStreak > longestStreak) {
        longestStreak = currentStreak;
      }
    } else {
      // ABSENT breaks current streak
      currentStreak = 0;
    }
  }

  // Update authoritative Streak record
  await prisma.streak.upsert({
    where: { userId },
    update: {
      currentStreak,
      longestStreak,
      totalDaysAttended,
      totalDaysEligible,
      lastAttendanceDate: lastAttendDate,
    },
    create: {
      userId,
      currentStreak,
      longestStreak,
      totalDaysAttended,
      totalDaysEligible,
      lastAttendanceDate: lastAttendDate,
    },
  });

  // Evaluate personal achievements
  await evaluatePersonalAchievements(userId, currentStreak, totalDaysAttended);

  return { currentStreak, longestStreak, totalDaysAttended, totalDaysEligible };
}

export async function evaluatePersonalAchievements(
  userId: string,
  currentStreak: number,
  totalAttended: number
) {
  const achievements = await prisma.achievement.findMany({
    where: { category: "PERSONAL" },
  });

  for (const ach of achievements) {
    let unlocked = false;
    let progress = 0;

    if (ach.code === "FIRST_FAJR") {
      progress = totalAttended >= 1 ? 1 : 0;
      unlocked = totalAttended >= 1;
    } else if (ach.code === "STREAK_7") {
      progress = Math.min(currentStreak, 7);
      unlocked = currentStreak >= 7;
    } else if (ach.code === "STREAK_14") {
      progress = Math.min(currentStreak, 14);
      unlocked = currentStreak >= 14;
    } else if (ach.code === "STREAK_30") {
      progress = Math.min(currentStreak, 30);
      unlocked = currentStreak >= 30;
    }

    if (unlocked) {
      await prisma.userAchievement.upsert({
        where: {
          userId_achievementId: {
            userId,
            achievementId: ach.id,
          },
        },
        update: {
          progress: ach.threshold,
          unlockedAt: new Date(),
        },
        create: {
          userId,
          achievementId: ach.id,
          progress: ach.threshold,
          unlockedAt: new Date(),
        },
      });
    } else if (progress > 0) {
      await prisma.userAchievement.upsert({
        where: {
          userId_achievementId: {
            userId,
            achievementId: ach.id,
          },
        },
        update: { progress },
        create: {
          userId,
          achievementId: ach.id,
          progress,
        },
      });
    }
  }
}
