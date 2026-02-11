import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-6">Agent Platform</h1>
        <p className="text-xl mb-8 max-w-2xl">
          Empower your team with custom AI Agents. 
          Onboard teams, create specialized agents, and automate workflows securely.
        </p>
        <Link 
          href="/login"
          className="bg-white text-indigo-600 px-8 py-3 rounded-full font-bold text-lg shadow-lg hover:bg-gray-100 transition"
        >
          Login to Platform
        </Link>
      </div>
    </div>
  );
}
