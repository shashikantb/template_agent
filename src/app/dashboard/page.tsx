import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/AdminDashboard";
import TeamDashboard from "@/components/TeamDashboard";
import UserDashboard from "@/components/UserDashboard";
import UserMenu from "@/components/UserMenu";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const role = session.user.role;

  return (
    <div className="min-h-screen bg-gray-100 p-8 text-black">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-lg shadow-sm">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Welcome back, {session.user.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-semibold rounded-full uppercase tracking-wide">
              {role.replace('_', ' ')}
            </span>
            <UserMenu />
          </div>
        </div>

        {role === "SUPER_ADMIN" && <AdminDashboard />}
        {role === "TEAM_ADMIN" && <TeamDashboard teamId={session.user.teamId!} userId={session.user.id} />}
        {role === "AGENT_USER" && <UserDashboard teamId={session.user.teamId!} userId={session.user.id} />}
      </div>
    </div>
  );
}
