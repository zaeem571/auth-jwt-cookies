import { readSession } from "@/app/lib/session";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions/auth";
import { connectDB } from "@/app/lib/db";
import User from "@/app/models/User";

export default async function Dashboard() {
  const session = await readSession();
  if (!session?.userId) redirect("/login");
  await connectDB();
  const user = await User.findById(session!.userId);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold ">Dashboard</h1>
        <p className="my-4">Welcome, {user.name}! You are our trusted user.</p>

        <form action={logout}>
          <button
            type="submit"
            className="bg-black text-white px-4 py-2 rounded"
          >
            Logout
          </button>
        </form>
      </div>
    </div>
  );
}
