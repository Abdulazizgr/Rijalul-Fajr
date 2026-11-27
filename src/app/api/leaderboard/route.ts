import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("type") || "personal"; // personal, team, mosque

    if (category === "personal") {
      const topMembers = await prisma.user.findMany({
        where: {
          isActive: true,
          role: "MEMBER",
          streak: {
            currentStreak: { gt: 0 },
          },
        },
        select: {
          id: true,
          displayName: true,
          mosque: { select: { id: true, name: true, subcity: true } },
          team: { select: { id: true, name: true } },
          streak: {
            select: {
              currentStreak: true,
              longestStreak: true,
              totalDaysAttended: true,
            },
          },
        },
        orderBy: [
          { streak: { currentStreak: "desc" } },
          { streak: { longestStreak: "desc" } },
          { streak: { totalDaysAttended: "desc" } },
        ],
        take: 50,
      });

      const ranked = topMembers.map((m, index) => ({
        rank: index + 1,
        id: m.id,
        displayName: m.displayName,
        mosqueName: m.mosque?.name || "Independent",
        subcity: m.mosque?.subcity || "Addis Ababa",
        teamName: m.team?.name || "General",
        currentStreak: m.streak?.currentStreak || 0,
        longestStreak: m.streak?.longestStreak || 0,
        totalDays: m.streak?.totalDaysAttended || 0,
      }));

      return NextResponse.json({ type: "personal", items: ranked });
    }

    if (category === "team") {
      const teams = await prisma.team.findMany({
        include: {
          mosque: { select: { name: true, subcity: true } },
          members: {
            where: { isActive: true },
            select: {
              streak: {
                select: { currentStreak: true, totalDaysAttended: true },
              },
            },
          },
          attendances: {
            where: { status: "PRESENT" },
            select: { id: true },
          },
        },
      });

      const rankedTeams = teams
        .map((team) => {
          const memberCount = team.members.length;
          const totalPresent = team.attendances.length;
          const avgStreak =
            memberCount > 0
              ? Math.round(
                  team.members.reduce((acc, m) => acc + (m.streak?.currentStreak || 0), 0) /
                    memberCount
                )
              : 0;

          return {
            id: team.id,
            teamName: team.name,
            mosqueName: team.mosque.name,
            subcity: team.mosque.subcity,
            memberCount,
            totalPresent,
            averageStreak: avgStreak,
          };
        })
        .sort((a, b) => b.totalPresent - a.totalPresent || b.averageStreak - a.averageStreak)
        .map((t, idx) => ({ rank: idx + 1, ...t }));

      return NextResponse.json({ type: "team", items: rankedTeams });
    }

    if (category === "mosque") {
      const mosques = await prisma.mosque.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: { users: true, teams: true },
          },
          attendanceRecords: {
            where: { status: "PRESENT" },
            select: { id: true },
          },
          users: {
            where: { role: "MEMBER", isActive: true },
            select: {
              streak: {
                select: { currentStreak: true },
              },
            },
          },
        },
      });

      // Provide dual rankings:
      // 1. By Total Fajr Congregation Count
      // 2. By Active Consistency Rate
      const rankedMosques = mosques.map((m) => {
        const memberCount = m.users.length;
        const totalPresent = m.attendanceRecords.length;
        const activeStreakCount = m.users.filter(
          (u) => (u.streak?.currentStreak || 0) > 0
        ).length;
        const consistencyRate =
          memberCount > 0 ? Math.round((activeStreakCount / memberCount) * 100) : 0;

        return {
          id: m.id,
          name: m.name,
          subcity: m.subcity,
          totalMembers: memberCount,
          totalPresent,
          activeStreakCount,
          consistencyRate, // percentage of members currently maintaining an active streak
        };
      });

      // Sort by consistency rate primary for fair play, with totalPresent secondary
      const consistencyLeaderboard = [...rankedMosques]
        .sort((a, b) => b.consistencyRate - a.consistencyRate || b.totalPresent - a.totalPresent)
        .map((m, idx) => ({ rank: idx + 1, ...m }));

      const sizeLeaderboard = [...rankedMosques]
        .sort((a, b) => b.totalMembers - a.totalMembers || b.totalPresent - a.totalPresent)
        .map((m, idx) => ({ rank: idx + 1, ...m }));

      return NextResponse.json({
        type: "mosque",
        byConsistency: consistencyLeaderboard,
        byCommunitySize: sizeLeaderboard,
      });
    }

    return NextResponse.json({ error: "Invalid leaderboard type" }, { status: 400 });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}
