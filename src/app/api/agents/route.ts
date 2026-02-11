import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const { searchParams } = new URL(req.url);
  const teamId = searchParams.get("teamId");

  if (!teamId) return new NextResponse("Missing teamId", { status: 400 });

  // Access control: Only allow if user belongs to team or is SUPER_ADMIN
  if (session.user.role !== "SUPER_ADMIN" && session.user.teamId !== teamId) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const agents = await prisma.agent.findMany({
    where: { teamId },
    orderBy: { createdAt: 'desc' }
  });

  return NextResponse.json(agents);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  try {
    const body = await req.json();
    const { name, description, systemPrompt, teamId, type, model, status } = body;

    if (session.user.role !== "SUPER_ADMIN" && session.user.teamId !== teamId) {
       // Also check if user is TEAM_ADMIN
       if (session.user.role !== "TEAM_ADMIN") {
          return new NextResponse("Forbidden", { status: 403 });
       }
       // Ensure they are creating for their own team
       if (session.user.teamId !== teamId) {
          return new NextResponse("Forbidden", { status: 403 });
       }
    }

    const agent = await prisma.agent.create({
      data: {
        name,
        description,
        systemPrompt,
        teamId,
        type: type || "CUSTOM",
        model: model || "llama-3.3-70b-versatile",
        status: status || "ACTIVE"
      }
    });

    return NextResponse.json(agent);
  } catch (error) {
    console.error(error);
    return new NextResponse("Error creating agent", { status: 500 });
  }
}
