import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const mosques = await prisma.mosque.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { users: true, teams: true, admins: true },
        },
        teams: {
          select: { id: true, name: true },
        },
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ mosques });
  } catch (error) {
    console.error("Fetch mosques error:", error);
    return NextResponse.json({ error: "Failed to fetch mosques" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Super Admin access required." },
        { status: 403 }
      );
    }

    const { name, subcity, woreda, address, phone, email, attendanceCutoffTime } =
      await request.json();

    if (!name || !subcity) {
      return NextResponse.json(
        { error: "Mosque name and sub-city are required" },
        { status: 400 }
      );
    }

    const newMosque = await prisma.mosque.create({
      data: {
        name: name.trim(),
        subcity: subcity.trim(),
        woreda: woreda?.trim() || null,
        address: address?.trim() || null,
        phone: phone?.trim() || null,
        email: email?.trim() || null,
        attendanceCutoffTime: attendanceCutoffTime?.trim() || "09:00",
        maxAdmins: 5,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, mosque: newMosque }, { status: 201 });
  } catch (error) {
    console.error("Create mosque error:", error);
    return NextResponse.json({ error: "Failed to create mosque" }, { status: 500 });
  }
}
