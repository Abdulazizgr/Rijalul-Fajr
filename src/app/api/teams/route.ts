import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const requestedMosqueId = searchParams.get("mosqueId") || user.mosqueId;

    if (!requestedMosqueId && user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Mosque ID required" }, { status: 400 });
    }

    const whereClause: any = {};
    if (requestedMosqueId) {
      whereClause.mosqueId = requestedMosqueId;
    }

    const teams = await prisma.team.findMany({
      where: whereClause,
      include: {
        mosque: { select: { id: true, name: true } },
        admins: {
          include: {
            user: { select: { id: true, displayName: true, fullName: true, phone: true } },
          },
        },
        _count: {
          select: { members: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ teams });
  } catch (error) {
    console.error("Fetch teams error:", error);
    return NextResponse.json({ error: "Failed to fetch teams" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !["SUPER_ADMIN", "MOSQUE_ADMIN"].includes(user.role)) {
      return NextResponse.json(
        { error: "Only Mosque Admins or Super Admins can create teams" },
        { status: 403 }
      );
    }

    const { name, description, mosqueId, supervisorId } = await request.json();

    const targetMosqueId = user.role === "SUPER_ADMIN" ? mosqueId : user.mosqueId;
    if (!targetMosqueId || !name) {
      return NextResponse.json(
        { error: "Team name and mosque ID are required" },
        { status: 400 }
      );
    }

    const newTeam = await prisma.team.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        mosqueId: targetMosqueId,
        createdBy: user.id,
      },
    });

    if (supervisorId) {
      await prisma.teamAdmin.create({
        data: {
          teamId: newTeam.id,
          userId: supervisorId,
        },
      });
      await prisma.user.update({
        where: { id: supervisorId },
        data: { role: "TEAM_ADMIN", teamId: newTeam.id },
      });
    }

    return NextResponse.json({ success: true, team: newTeam }, { status: 201 });
  } catch (error) {
    console.error("Create team error:", error);
    return NextResponse.json({ error: "Failed to create team" }, { status: 500 });
  }
}
