import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import NavBar from "@/components/NavBar";
import VoteBoard from "./VoteBoard";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <>
      <NavBar user={session} />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-orange-800 mb-1">This Week's Menu</h1>
        <p className="text-zinc-600 mb-6">Vote once per meal, per day. You can change your vote anytime before the week is cooked.</p>
        <VoteBoard user={session} />
      </main>
    </>
  );
}
