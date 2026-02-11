import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const { searchParams } = new URL(req.url);
  const teamId = searchParams.get("teamId");

  if (!teamId) return new NextResponse("Missing teamId", { status: 400 });

  if (session.user.role !== "SUPER_ADMIN" && session.user.teamId !== teamId) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const users = await prisma.user.findMany({
    where: { teamId },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: 'desc' }
  });

  return NextResponse.json(users);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  try {
    const body = await req.json();
    const { name, email, password, role, teamId } = body;

    // Only TEAM_ADMIN or SUPER_ADMIN can create users
    if (session.user.role !== "SUPER_ADMIN" && session.user.role !== "TEAM_ADMIN") {
        return new NextResponse("Forbidden", { status: 403 });
    }
    
    if (session.user.role === "TEAM_ADMIN" && session.user.teamId !== teamId) {
        return new NextResponse("Forbidden", { status: 403 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        teamId
      }
    });

    // Don't return password
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    console.error(error);
    return new NextResponse("Error creating user", { status: 500 });
  }
}
