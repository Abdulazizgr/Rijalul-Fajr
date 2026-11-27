import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, createSessionToken, COOKIE_NAME } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { phone, password, fullName, displayName, mosqueId, teamId, isMinor, guardianConsent } =
      await request.json();

    if (!phone || !password || !fullName || !mosqueId) {
      return NextResponse.json(
        { error: "Phone, password, full name, and mosque are required" },
        { status: 400 }
      );
    }

    let cleanPhone = phone.trim();
    if (cleanPhone.startsWith("0")) {
      cleanPhone = "+251" + cleanPhone.substring(1);
    }

    // Check if phone exists
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ phone: cleanPhone }, { phone: phone.trim() }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A user with this phone number already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const resolvedDisplayName = displayName?.trim() || fullName.split(" ")[0];

    const newUser = await prisma.user.create({
      data: {
        phone: cleanPhone,
        passwordHash,
        fullName: fullName.trim(),
        displayName: resolvedDisplayName,
        role: "MEMBER",
        mosqueId,
        teamId: teamId || null,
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
        mosque: { select: { id: true, name: true, subcity: true } },
        team: { select: { id: true, name: true } },
      },
    });

    const token = await createSessionToken({
      userId: newUser.id,
      role: "MEMBER",
      mosqueId: newUser.mosqueId,
      teamId: newUser.teamId,
      phone: newUser.phone,
      displayName: newUser.displayName,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        phone: newUser.phone,
        displayName: newUser.displayName,
        fullName: newUser.fullName,
        role: newUser.role,
        mosqueId: newUser.mosqueId,
        teamId: newUser.teamId,
      },
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
