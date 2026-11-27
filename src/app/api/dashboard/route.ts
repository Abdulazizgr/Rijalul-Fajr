import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getTodayCampaignDate } from "@/lib/attendance";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const today = getTodayCampaignDate();

    // 1. Super Admin Dashboard
    if (user.role === "SUPER_ADMIN") {
      const [
        totalMosques,
        totalAdmins,
        totalMembers,
        totalTeams,
        pendingRequests,
        todayAttendances,
      ] = await Promise.all([
        prisma.mosque.count({ where: { isActive: true } }),
        prisma.user.count({ where: { role: "MOSQUE_ADMIN", isActive: true } }),
        prisma.user.count({ where: { role: "MEMBER", isActive: true } }),
        prisma.team.count(),
        prisma.mosqueAdminRequest.count({ where: { status: "PENDING" } }),
        prisma.attendanceRecord.count({ where: { campaignDate: today, status: "PRESENT" } }),
      ]);

      const recentMosques = await prisma.mosque.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { users: true, teams: true, admins: true } } },
      });

      return NextResponse.json({
        role: "SUPER_ADMIN",
        metrics: {
          totalMosques,
          totalAdmins,
          totalMembers,
          totalTeams,
          pendingRequests,
          todayAttendances,
        },
        recentMosques,
      });
    }

    // 2. Mosque Admin Dashboard
    if (user.role === "MOSQUE_ADMIN") {
      if (!user.mosqueId) {
        return NextResponse.json({ error: "No mosque assigned to this admin" }, { status: 400 });
      }

      const mosque = await prisma.mosque.findUnique({
        where: { id: user.mosqueId },
        include: {
          teams: {
            include: {
              _count: { select: { members: true } },
            },
          },
          admins: {
            include: {
              user: { select: { id: true, displayName: true, phone: true } },
            },
          },
        },
      });

      const [totalMembers, todayPresent, todaySubmitted] = await Promise.all([
        prisma.user.count({ where: { mosqueId: user.mosqueId, role: "MEMBER", isActive: true } }),
        prisma.attendanceRecord.count({
          where: { mosqueId: user.mosqueId, campaignDate: today, status: "PRESENT" },
        }),
        prisma.attendanceRecord.count({
          where: { mosqueId: user.mosqueId, campaignDate: today },
        }),
      ]);

      const participationRate =
        totalMembers > 0 ? Math.round((todayPresent / totalMembers) * 100) : 0;

      return NextResponse.json({
        role: "MOSQUE_ADMIN",
        mosque,
        metrics: {
          totalMembers,
          totalTeams: mosque?.teams.length || 0,
          todayPresent,
          todaySubmitted,
          participationRate,
          today,
        },
      });
    }

    // 3. Team Admin Dashboard
    if (user.role === "TEAM_ADMIN") {
      const team = await prisma.team.findUnique({
        where: { id: user.teamId || "" },
        include: {
          mosque: { select: { id: true, name: true, attendanceCutoffTime: true } },
          members: {
            where: { isActive: true },
            select: {
              id: true,
              displayName: true,
              fullName: true,
              streak: true,
            },
          },
        },
      });

      const todayRecords = await prisma.attendanceRecord.findMany({
        where: { teamId: user.teamId || "", campaignDate: today },
      });

      return NextResponse.json({
        role: "TEAM_ADMIN",
        team,
        today,
        submissionStatus: {
          total: team?.members.length || 0,
          submitted: todayRecords.length,
          present: todayRecords.filter((r) => r.status === "PRESENT").length,
        },
      });
    }

    // 4. Member Dashboard
    const streak = await prisma.streak.findUnique({
      where: { userId: user.id },
    });

    const todayRecord = await prisma.attendanceRecord.findUnique({
      where: {
        memberId_campaignDate: {
          memberId: user.id,
          campaignDate: today,
        },
      },
    });

    // Last 7 days history
    const past7Days: { date: string; status: string | null }[] = [];
    const todayObj = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(todayObj);
      d.setDate(d.getDate() - i);
      const formatted = d.toISOString().split("T")[0];
      past7Days.push({ date: formatted, status: null });
    }

    const pastRecords = await prisma.attendanceRecord.findMany({
      where: {
        memberId: user.id,
        campaignDate: {
          gte: past7Days[0].date,
          lte: today,
        },
      },
    });

    const map = new Map(pastRecords.map((r) => [r.campaignDate, r.status]));
    const weekHistory = past7Days.map((day) => ({
      date: day.date,
      status: map.get(day.date) || (day.date === today ? "PENDING" : "MISSED"),
    }));

    // User achievements
    const allAchievements = await prisma.achievement.findMany({
      include: {
        userAchievements: {
          where: { userId: user.id },
        },
      },
    });

    const achievementsProgress = allAchievements.map((ach) => {
      const userAch = ach.userAchievements[0];
      return {
        id: ach.id,
        code: ach.code,
        titleEn: ach.titleEn,
        titleAm: ach.titleAm,
        titleOm: ach.titleOm,
        descriptionEn: ach.descriptionEn,
        threshold: ach.threshold,
        iconName: ach.iconName,
        badgeColor: ach.badgeColor,
        isUnlocked: !!userAch?.unlockedAt,
        progress: userAch?.progress || 0,
      };
    });

    return NextResponse.json({
      role: "MEMBER",
      user,
      today,
      streak: streak || { currentStreak: 0, longestStreak: 0, totalDaysAttended: 0 },
      todayStatus: todayRecord ? todayRecord.status : "NOT_RECORDED",
      weekHistory,
      achievements: achievementsProgress,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 });
  }
}
