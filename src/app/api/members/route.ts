import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get("teamId");
    const mosqueId = searchParams.get("mosqueId") || user.mosqueId;
    const query = searchParams.get("q") || "";

    const where: any = { isActive: true };

    if (user.role === "TEAM_ADMIN" && user.teamId) {
      where.teamId = user.teamId;
    } else if (teamId) {
      where.teamId = teamId;
    } else if (mosqueId && user.role !== "SUPER_ADMIN") {
      where.mosqueId = mosqueId;
    }

    if (query.trim()) {
      where.OR = [
        { fullName: { contains: query.trim() } },
        { displayName: { contains: query.trim() } },
        { phone: { contains: query.trim() } },
      ];
    }

    const members = await prisma.user.findMany({
      where,
      select: {
        id: true,
        displayName: true,
        fullName: true,
        phone: true,
        role: true,
        teamId: true,
        mosqueId: true,
        team: { select: { id: true, name: true } },
        mosque: { select: { id: true, name: true } },
        streak: {
          select: {
            currentStreak: true,
            longestStreak: true,
            totalDaysAttended: true,
            totalDaysEligible: true,
            lastAttendanceDate: true,
          },
        },
      },
      orderBy: { fullName: "asc" },
    });

    return NextResponse.json({ members });
  } catch (error) {
    console.error("Fetch members error:", error);
    return NextResponse.json({ error: "Failed to fetch members" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role === "MEMBER") {
      return NextResponse.json(
        { error: "Only administrators can register members" },
        { status: 403 }
      );
    }

    const { fullName, displayName, phone, teamId, mosqueId, isMinor, guardianConsent } =
      await request.json();

    const targetMosqueId = user.role === "SUPER_ADMIN" ? mosqueId : user.mosqueId;
    const targetTeamId = user.role === "TEAM_ADMIN" ? user.teamId : teamId;

    if (!fullName || !phone || !targetMosqueId) {
      return NextResponse.json(
        { error: "Full name, phone number, and mosque are required" },
        { status: 400 }
      );
    }

    let cleanPhone = phone.trim();
    if (cleanPhone.startsWith("0")) {
      cleanPhone = "+251" + cleanPhone.substring(1);
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ phone: cleanPhone }, { phone: phone.trim() }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "User with this phone number is already registered" },
        { status: 409 }
      );
    }

    // Default password for admin-registered users: last 6 digits of phone
    const defaultPassword = cleanPhone.slice(-6);
    const passwordHash = await hashPassword(defaultPassword);

    const newMember = await prisma.user.create({
      data: {
        fullName: fullName.trim(),
        displayName: displayName?.trim() || fullName.split(" ")[0],
        phone: cleanPhone,
        passwordHash,
        role: "MEMBER",
        mosqueId: targetMosqueId,
        teamId: targetTeamId || null,
        isMinor: !!isMinor,
        guardianConsent: !!guardianConsent,
        streak: {
          create: {
            currentStreak: 0,
            longestStreak: 0,
            totalDaysAttended: 0,
            totalDaysEligible: 0,
          },
        },
      },
      include: {
        team: { select: { id: true, name: true } },
        streak: true,
      },
    });

    return NextResponse.json({ success: true, member: newMember }, { status: 201 });
  } catch (error) {
    console.error("Create member error:", error);
    return NextResponse.json({ error: "Failed to create member" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role === "MEMBER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { memberId, teamId, role } = await request.json();
    if (!memberId) {
      return NextResponse.json({ error: "Member ID required" }, { status: 400 });
    }

    const updateData: any = {};
    if (teamId !== undefined) updateData.teamId = teamId || null;
    if (role && ["MEMBER", "TEAM_ADMIN"].includes(role)) updateData.role = role;

    const updated = await prisma.user.update({
      where: { id: memberId },
      data: updateData,
    });

    return NextResponse.json({ success: true, member: updated });
  } catch (error) {
    console.error("Update member error:", error);
    return NextResponse.json({ error: "Failed to update member" }, { status: 500 });
  }
}
