import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getTodayCampaignDate, recalculateUserStreak } from "@/lib/attendance";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") || getTodayCampaignDate();
    const teamId = searchParams.get("teamId") || user.teamId;

    if (!teamId && user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Team ID is required" }, { status: 400 });
    }

    // Fetch team with members
    const team = await prisma.team.findUnique({
      where: { id: teamId || "" },
      include: {
        mosque: {
          select: { id: true, name: true, attendanceCutoffTime: true },
        },
        members: {
          where: { isActive: true },
          select: {
            id: true,
            fullName: true,
            displayName: true,
            phone: true,
            streak: {
              select: {
                currentStreak: true,
                longestStreak: true,
                totalDaysAttended: true,
              },
            },
          },
          orderBy: { fullName: "asc" },
        },
      },
    });

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    // Fetch existing attendance records for this team & date
    const records = await prisma.attendanceRecord.findMany({
      where: {
        teamId: team.id,
        campaignDate: date,
      },
      include: {
        recordedBy: {
          select: { displayName: true },
        },
        auditLogs: {
          orderBy: { changedAt: "desc" },
          take: 3,
        },
      },
    });

    const recordMap = new Map(records.map((r) => [r.memberId, r]));

    const memberStatus = team.members.map((member) => {
      const rec = recordMap.get(member.id);
      return {
        memberId: member.id,
        fullName: member.fullName,
        displayName: member.displayName,
        phone: member.phone,
        currentStreak: member.streak?.currentStreak || 0,
        status: rec ? rec.status : null,
        recordId: rec ? rec.id : null,
        recordedBy: rec?.recordedBy?.displayName || null,
        updatedAt: rec?.updatedAt || null,
        hasAuditLog: (rec?.auditLogs?.length || 0) > 0,
      };
    });

    return NextResponse.json({
      date,
      team: {
        id: team.id,
        name: team.name,
        mosque: team.mosque,
      },
      cutoffTime: team.mosque.attendanceCutoffTime,
      members: memberStatus,
      totalCount: team.members.length,
      submittedCount: records.length,
      presentCount: records.filter((r) => r.status === "PRESENT").length,
    });
  } catch (error) {
    console.error("Fetch attendance error:", error);
    return NextResponse.json({ error: "Failed to fetch attendance" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role === "MEMBER") {
      return NextResponse.json(
        { error: "Members cannot record or edit attendance." },
        { status: 403 }
      );
    }

    const { teamId, campaignDate, attendances, auditReason } = await request.json();
    // attendances: Array of { memberId: string, status: "PRESENT" | "ABSENT" }

    if (!teamId || !campaignDate || !Array.isArray(attendances) || attendances.length === 0) {
      return NextResponse.json(
        { error: "Team ID, campaign date, and attendances array required" },
        { status: 400 }
      );
    }

    // Role verification
    if (user.role === "TEAM_ADMIN" && user.teamId !== teamId) {
      return NextResponse.json(
        { error: "You can only submit attendance for your assigned team." },
        { status: 403 }
      );
    }

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: { mosqueId: true },
    });

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    if (user.role === "MOSQUE_ADMIN" && user.mosqueId !== team.mosqueId) {
      return NextResponse.json(
        { error: "You can only submit attendance for teams in your mosque." },
        { status: 403 }
      );
    }

    const processedMemberIds: string[] = [];

    // Process attendance submissions in transaction
    await prisma.$transaction(async (tx) => {
      for (const item of attendances) {
        const { memberId, status } = item;
        if (!["PRESENT", "ABSENT"].includes(status)) continue;

        const existingRecord = await tx.attendanceRecord.findUnique({
          where: {
            memberId_campaignDate: {
              memberId,
              campaignDate,
            },
          },
        });

        if (existingRecord) {
          // If status is changed, create an audit log
          if (existingRecord.status !== status) {
            const record = await tx.attendanceRecord.update({
              where: { id: existingRecord.id },
              data: {
                status,
                recordedById: user.id,
              },
            });

            await tx.attendanceAuditLog.create({
              data: {
                attendanceRecordId: record.id,
                memberId,
                oldStatus: existingRecord.status,
                newStatus: status,
                reason: auditReason || "Attendance correction by administrator",
                changedById: user.id,
              },
            });
          }
        } else {
          // New attendance record
          await tx.attendanceRecord.create({
            data: {
              memberId,
              mosqueId: team.mosqueId,
              teamId,
              campaignDate,
              status,
              recordedById: user.id,
              syncStatus: "SYNCED",
            },
          });
        }
        processedMemberIds.push(memberId);
      }
    });

    // Recalculate streaks for all affected members
    for (const memberId of processedMemberIds) {
      await recalculateUserStreak(memberId);
    }

    return NextResponse.json({
      success: true,
      processedCount: processedMemberIds.length,
      campaignDate,
    });
  } catch (error) {
    console.error("Submit attendance error:", error);
    return NextResponse.json({ error: "Failed to submit attendance" }, { status: 500 });
  }
}
