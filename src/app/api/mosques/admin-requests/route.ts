import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin authorization required" }, { status: 403 });
    }

    const requests = await prisma.mosqueAdminRequest.findMany({
      include: {
        mosque: {
          select: { id: true, name: true, subcity: true, maxAdmins: true },
        },
        user: {
          select: { id: true, fullName: true, phone: true, email: true },
        },
        reviewedBy: {
          select: { id: true, displayName: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Fetch admin requests error:", error);
    return NextResponse.json({ error: "Failed to fetch admin requests" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { mosqueId, requestNotes } = await request.json();
    if (!mosqueId) {
      return NextResponse.json({ error: "Mosque ID is required" }, { status: 400 });
    }

    // Check existing request
    const existing = await prisma.mosqueAdminRequest.findFirst({
      where: {
        mosqueId,
        userId: user.id,
        status: "PENDING",
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You already have a pending application for this mosque" },
        { status: 409 }
      );
    }

    const newReq = await prisma.mosqueAdminRequest.create({
      data: {
        mosqueId,
        userId: user.id,
        requestNotes: requestNotes?.trim() || null,
        status: "PENDING",
      },
    });

    return NextResponse.json({ success: true, request: newReq }, { status: 201 });
  } catch (error) {
    console.error("Submit admin request error:", error);
    return NextResponse.json({ error: "Failed to submit request" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin authorization required" }, { status: 403 });
    }

    const { requestId, status, reviewNote } = await request.json();

    if (!requestId || !["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status or request ID" }, { status: 400 });
    }

    const adminRequest = await prisma.mosqueAdminRequest.findUnique({
      where: { id: requestId },
      include: { mosque: { include: { admins: true } } },
    });

    if (!adminRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (status === "APPROVED") {
      // Enforce maximum 5 active admins per mosque!
      if (adminRequest.mosque.admins.length >= adminRequest.mosque.maxAdmins) {
        return NextResponse.json(
          {
            error: `Mosque has already reached its maximum allowed limit of ${adminRequest.mosque.maxAdmins} administrators.`,
          },
          { status: 400 }
        );
      }

      await prisma.$transaction([
        prisma.mosqueAdminRequest.update({
          where: { id: requestId },
          data: {
            status: "APPROVED",
            reviewNote,
            reviewedById: user.id,
            reviewedAt: new Date(),
          },
        }),
        prisma.mosqueAdmin.upsert({
          where: {
            mosqueId_userId: {
              mosqueId: adminRequest.mosqueId,
              userId: adminRequest.userId,
            },
          },
          update: {},
          create: {
            mosqueId: adminRequest.mosqueId,
            userId: adminRequest.userId,
            assignedAt: new Date(),
          },
        }),
        prisma.user.update({
          where: { id: adminRequest.userId },
          data: {
            role: "MOSQUE_ADMIN",
            mosqueId: adminRequest.mosqueId,
          },
        }),
      ]);
    } else {
      // REJECTED
      await prisma.mosqueAdminRequest.update({
        where: { id: requestId },
        data: {
          status: "REJECTED",
          reviewNote,
          reviewedById: user.id,
          reviewedAt: new Date(),
        },
      });
    }

    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error("Review request error:", error);
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}
