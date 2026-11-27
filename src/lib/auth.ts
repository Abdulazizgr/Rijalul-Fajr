import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "rijalul-fajr-secure-secret-key-addis-ababa-2026"
);

export const COOKIE_NAME = "rijalul_fajr_token";

export interface SessionPayload {
  userId: string;
  role: "SUPER_ADMIN" | "MOSQUE_ADMIN" | "TEAM_ADMIN" | "MEMBER";
  mosqueId?: string | null;
  teamId?: string | null;
  phone: string;
  displayName: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<{
  id: string;
  phone: string;
  email: string | null;
  displayName: string;
  fullName: string;
  role: string;
  mosqueId: string | null;
  teamId: string | null;
  mosque?: { id: string; name: string; subcity: string } | null;
  team?: { id: string; name: string } | null;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId, isActive: true },
    include: {
      mosque: {
        select: { id: true, name: true, subcity: true },
      },
      team: {
        select: { id: true, name: true },
      },
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    phone: user.phone,
    email: user.email,
    displayName: user.displayName,
    fullName: user.fullName,
    role: user.role,
    mosqueId: user.mosqueId,
    teamId: user.teamId,
    mosque: user.mosque,
    team: user.team,
  };
}
