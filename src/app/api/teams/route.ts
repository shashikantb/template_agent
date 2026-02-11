import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const teams = await prisma.team.findMany({
    include: {
      _count: {
        select: { users: true, agents: true },
      },
    },
  });

  return NextResponse.json(teams);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const { name, adminEmail, adminPassword } = await req.json();

    if (!name || !adminEmail || !adminPassword) {
      return new NextResponse("Missing fields", { status: 400 });
    }

    // Transaction to create team and admin user
    const result = await prisma.$transaction(async (tx) => {
      const team = await tx.team.create({
        data: { name },
      });

      const hashedPassword = await bcrypt.hash(adminPassword, 10);

      await tx.user.create({
        data: {
          email: adminEmail,
          password: hashedPassword,
          name: `${name} Admin`,
          role: "TEAM_ADMIN",
          teamId: team.id,
        },
      });

      return team;
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return new NextResponse("Error creating team", { status: 500 });
  }
}
